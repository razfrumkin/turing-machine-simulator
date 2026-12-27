use crate::ast::{CaseNode, ConstantNode, Name, Program, StateNode, SymbolNode, TargetNode};
use crate::diagnostic::{Diagnostic, Expected, Problem};
use crate::machine::Direction;
use crate::span::Span;
use crate::token::{Token, TokenKind, Tokens};

pub fn parse(tokens: Tokens, diagnostics: &mut Vec<Diagnostic>) -> Program {
    let has_all_names = !tokens.end.is_malformed;
    let parser = Parser {
        tokens,
        index: 0,
        diagnostics,
        program: Program {
            constants: Vec::new(),
            states: Vec::new(),
            has_all_names,
        },
    };

    parser.run()
}

struct Parser<'a> {
    tokens: Tokens,
    index: usize,
    diagnostics: &'a mut Vec<Diagnostic>,
    program: Program,
}

/// Methods that return `None` have already reported why. The caller then moves
/// to a place where parsing can safely continue.
impl Parser<'_> {
    fn run(mut self) -> Program {
        loop {
            match self.current().kind {
                TokenKind::EndOfFile => break,
                TokenKind::Define => self.parse_constant(),
                TokenKind::Initial | TokenKind::State => self.parse_state(),
                _ => {
                    self.report_unexpected(Expected::Declaration);
                    self.program.has_all_names = false;
                    self.skip_to_declaration();
                }
            }
        }

        self.program
    }

    fn parse_constant(&mut self) {
        self.advance();

        let Some(name) = self.parse_name(Expected::ConstantName) else {
            self.program.has_all_names = false;
            self.skip_to_declaration();

            return;
        };

        let value = if let TokenKind::Character(value) = self.current().kind {
            self.advance();

            value
        } else {
            self.report_unexpected(Expected::ConstantValue);
            self.skip_to_declaration();

            None
        };

        self.program.constants.push(ConstantNode { name, value });
    }

    fn parse_state(&mut self) {
        let initial = self.accept(&TokenKind::Initial);

        if self.accept(&TokenKind::State).is_none() {
            self.report_unexpected(Expected::StateKeyword);

            if !matches!(self.current().kind, TokenKind::Identifier(_)) {
                self.program.has_all_names = false;
                self.skip_to_declaration();

                return;
            }
        }

        let name = self.parse_name(Expected::StateName);
        let has_header = name.is_some()
            && self
                .expect(&TokenKind::OpenBrace, Expected::OpenBrace)
                .is_some();
        let has_body = has_header || self.recover_header();

        if !has_header {
            self.program.has_all_names = false;
        }

        let cases = if has_body {
            self.parse_cases()
        } else {
            Vec::new()
        };

        self.program.states.push(StateNode {
            initial,
            name,
            cases,
        });
    }

    /// Moves into the body of a state whose header is broken, so its cases are
    /// still checked. Returns whether there is a body.
    fn recover_header(&mut self) -> bool {
        let start = self.index;

        loop {
            match self.current().kind {
                TokenKind::OpenBrace => {
                    self.advance();

                    return true;
                }
                TokenKind::CloseBrace => {
                    self.index = start;

                    return true;
                }
                TokenKind::EndOfFile => return false,
                _ if self.is_at_declaration() => return false,
                _ => self.advance(),
            }
        }
    }

    fn parse_cases(&mut self) -> Vec<CaseNode> {
        let mut cases = Vec::new();

        loop {
            if self.accept(&TokenKind::CloseBrace).is_some() {
                break;
            }

            if self.current().kind == TokenKind::EndOfFile || self.is_at_declaration() {
                self.report_unexpected(Expected::CloseBrace);

                break;
            }

            let start = self.index;
            match self.parse_case() {
                Some(case) => cases.push(case),
                None => self.skip_to_next_case(start),
            }
        }

        cases
    }

    fn parse_case(&mut self) -> Option<CaseNode> {
        let read = self.parse_symbol(Expected::CaseOrCloseBrace)?;
        self.expect(&TokenKind::Slash, Expected::Slash)?;
        let write = self.parse_symbol(Expected::WriteSymbol)?;
        self.expect(&TokenKind::Comma, Expected::Comma)?;
        let direction = self.parse_direction()?;
        self.expect(&TokenKind::Arrow, Expected::Arrow)?;
        let target = self.parse_target()?;
        let span = read.span().to(target.span());

        Some(CaseNode {
            read,
            write,
            direction,
            target,
            span,
        })
    }

    fn parse_symbol(&mut self, expected: Expected) -> Option<SymbolNode> {
        if let TokenKind::Character(value) = self.current().kind {
            let span = self.current().span;
            self.advance();

            return Some(SymbolNode::Literal { value, span });
        }

        self.parse_name(expected).map(SymbolNode::Constant)
    }

    fn parse_direction(&mut self) -> Option<Direction> {
        if self.accept(&TokenKind::Left).is_some() {
            return Some(Direction::Left);
        }

        self.expect(&TokenKind::Right, Expected::Direction)?;

        Some(Direction::Right)
    }

    fn parse_target(&mut self) -> Option<TargetNode> {
        if let Some(span) = self.accept(&TokenKind::SelfKeyword) {
            return Some(TargetNode::Itself(span));
        }

        // The target is missing, and this name starts the next case.
        if self.is_at_case() {
            self.report_unexpected(Expected::Target);

            return None;
        }

        self.parse_name(Expected::Target).map(TargetNode::State)
    }

    fn parse_name(&mut self, expected: Expected) -> Option<Name> {
        if let TokenKind::Identifier(text) = &self.current().kind {
            let name = Name {
                text: text.clone(),
                span: self.current().span,
            };
            self.advance();

            return Some(name);
        }

        self.report_unexpected(expected);

        None
    }

    fn skip_to_declaration(&mut self) {
        while !matches!(
            self.current().kind,
            TokenKind::Define | TokenKind::Initial | TokenKind::State | TokenKind::EndOfFile
        ) {
            self.advance();
        }
    }

    /// `start` is where the broken case began. A case can't resume there, or
    /// parsing would never move on.
    fn skip_to_next_case(&mut self, start: usize) {
        loop {
            let is_new_case = self.index > start && self.is_at_case();
            let is_state_over = matches!(
                self.current().kind,
                TokenKind::CloseBrace | TokenKind::EndOfFile
            );
            if is_new_case || is_state_over || self.is_at_declaration() {
                return;
            }

            let is_arrow = self.current().kind == TokenKind::Arrow;
            self.advance();

            let is_at_target = matches!(
                self.current().kind,
                TokenKind::SelfKeyword | TokenKind::Identifier(_)
            );
            if is_arrow && is_at_target && !self.is_at_case() {
                self.advance();

                return;
            }
        }
    }

    fn is_at_case(&self) -> bool {
        matches!(
            self.current().kind,
            TokenKind::Character(_) | TokenKind::Identifier(_)
        ) && self.next().kind == TokenKind::Slash
    }

    /// Tells a real declaration from a reserved word used as a name, as in
    /// `R -> state` or `my-state`.
    fn is_at_declaration(&self) -> bool {
        !self.is_joined_to_malformed()
            && matches!(
                self.current().kind,
                TokenKind::Define | TokenKind::Initial | TokenKind::State
            )
            && !matches!(
                self.next().kind,
                TokenKind::CloseBrace
                    | TokenKind::Slash
                    | TokenKind::Comma
                    | TokenKind::Arrow
                    | TokenKind::Character(_)
            )
    }

    fn is_joined_to_malformed(&self) -> bool {
        let previous = self
            .index
            .checked_sub(1)
            .and_then(|index| self.tokens.list.get(index));

        previous
            .is_some_and(|token| token.is_malformed && token.span.end == self.current().span.start)
    }

    fn accept(&mut self, kind: &TokenKind) -> Option<Span> {
        if self.current().kind != *kind {
            return None;
        }

        let span = self.current().span;
        self.advance();

        Some(span)
    }

    fn expect(&mut self, kind: &TokenKind, expected: Expected) -> Option<Span> {
        let span = self.accept(kind);

        if span.is_none() {
            self.report_unexpected(expected);
        }

        span
    }

    fn report_unexpected(&mut self, expected: Expected) {
        let token = self.current();
        if token.is_malformed {
            return;
        }

        let span = token.span;
        self.diagnostics.push(Diagnostic {
            problem: Problem::UnexpectedToken { expected },
            span,
        });
    }

    fn current(&self) -> &Token {
        self.tokens.list.get(self.index).unwrap_or(&self.tokens.end)
    }

    fn next(&self) -> &Token {
        self.tokens
            .list
            .get(self.index + 1)
            .unwrap_or(&self.tokens.end)
    }

    fn advance(&mut self) {
        self.index += 1;
    }
}
