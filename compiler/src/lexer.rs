use crate::diagnostic::{Diagnostic, Problem};
use crate::span::Span;
use crate::token::{Token, TokenKind, Tokens};

pub fn lex(source: &str, diagnostics: &mut Vec<Diagnostic>) -> Tokens {
    let lexer = Lexer {
        characters: source.chars().collect(),
        index: 0,
        position: Position {
            offset: 0,
            line: 1,
            column: 1,
        },
        tokens: Vec::new(),
        comments: Vec::new(),
        diagnostics,
    };

    lexer.run()
}

#[derive(Clone, Copy)]
struct Position {
    offset: u32,
    line: u32,
    column: u32,
}

struct Lexer<'a> {
    characters: Vec<char>,
    index: usize,
    position: Position,
    tokens: Vec<Token>,
    comments: Vec<Span>,
    diagnostics: &'a mut Vec<Diagnostic>,
}

impl Lexer<'_> {
    fn run(mut self) -> Tokens {
        let mut is_cut_short = false;

        while let Some(character) = self.peek(0) {
            let start = self.position;

            match character {
                _ if is_space(character) => self.advance(),
                '#' => {
                    is_cut_short = !self.skip_comment();
                    self.comments.push(self.span_from(start));
                }
                '\'' => self.lex_character(),
                '-' => self.lex_arrow(),
                '{' => self.lex_punctuation(TokenKind::OpenBrace),
                '}' => self.lex_punctuation(TokenKind::CloseBrace),
                '/' => self.lex_punctuation(TokenKind::Slash),
                ',' => self.lex_punctuation(TokenKind::Comma),
                _ if is_name_start(character) => {
                    let text = self.take_while(is_name_part);
                    self.push(keyword_or_name(text), start);
                }
                _ => {
                    let text = self.take_while(is_illegal);
                    self.push_malformed(
                        TokenKind::Illegal,
                        start,
                        Problem::IllegalCharacter { text },
                    );
                }
            }
        }

        let end = Token {
            kind: TokenKind::EndOfFile,
            span: self.span_from(self.position),
            is_malformed: is_cut_short,
        };

        Tokens {
            list: self.tokens,
            end,
            comments: self.comments,
        }
    }

    /// Returns whether the comment was closed.
    fn skip_comment(&mut self) -> bool {
        let start = self.position;
        self.advance();
        let opening = self.span_from(start);

        while let Some(character) = self.peek(0) {
            self.advance();
            if character == '#' {
                return true;
            }
        }

        self.report(Problem::UnclosedComment, opening);

        false
    }

    fn lex_character(&mut self) {
        let start = self.position;
        self.advance();

        // Checked first, because `'''` is a valid apostrophe.
        if let (Some(symbol), Some('\'')) = (self.peek(0), self.peek(1)) {
            self.advance();
            self.advance();
            self.push(TokenKind::Character(Some(symbol)), start);

            return;
        }

        let problem = if self.peek(0) == Some('\'') {
            self.advance();

            Problem::EmptyCharacter
        } else if let Some(length) = self.length_to_closing_quote() {
            for _ in 0..=length {
                self.advance();
            }

            Problem::CharacterTooLong
        } else {
            if self.peek(0).is_some_and(|next| !is_space(next)) {
                self.advance();
                self.take_while(|next| !is_space(next) && !is_delimiter(next));
            }

            Problem::UnclosedCharacter
        };

        self.push_malformed(TokenKind::Character(None), start, problem);
    }

    /// Finds the quote that ends a symbol that is too long. Punctuation or a
    /// line break on the way means the next quote belongs to something else,
    /// as in `'1 / '0'`.
    fn length_to_closing_quote(&self) -> Option<usize> {
        let rest = self.characters.get(self.index..)?;
        let length = rest.iter().position(|next| *next == '\'')?;
        let (first, others) = rest.get(..length)?.split_first()?;
        let is_one_symbol = !is_line_break(*first)
            && others
                .iter()
                .all(|next| !is_line_break(*next) && !is_delimiter(*next));

        is_one_symbol.then_some(length)
    }

    fn lex_arrow(&mut self) {
        let start = self.position;
        self.advance();

        if self.peek(0) == Some('>') {
            self.advance();
            self.push(TokenKind::Arrow, start);
        } else {
            self.push_malformed(TokenKind::Arrow, start, Problem::IncompleteArrow);
        }
    }

    fn lex_punctuation(&mut self, kind: TokenKind) {
        let start = self.position;
        self.advance();
        self.push(kind, start);
    }

    fn take_while(&mut self, matches: impl Fn(char) -> bool) -> String {
        let mut text = String::new();

        while let Some(character) = self.peek(0).filter(|next| matches(*next)) {
            text.push(character);
            self.advance();
        }

        text
    }

    fn peek(&self, distance: usize) -> Option<char> {
        self.characters.get(self.index + distance).copied()
    }

    fn advance(&mut self) {
        let Some(character) = self.peek(0) else {
            return;
        };

        self.index += 1;
        self.position.offset += if character.len_utf16() == 2 { 2 } else { 1 };

        // `\r\n` is one line break, counted at the `\n`.
        let ends_line = character == '\n' || (character == '\r' && self.peek(0) != Some('\n'));
        if ends_line {
            self.position.line += 1;
            self.position.column = 1;
        } else {
            self.position.column += 1;
        }
    }

    fn span_from(&self, start: Position) -> Span {
        Span {
            start: start.offset,
            end: self.position.offset,
            line: start.line,
            column: start.column,
        }
    }

    fn push(&mut self, kind: TokenKind, start: Position) {
        self.tokens.push(Token {
            kind,
            span: self.span_from(start),
            is_malformed: false,
        });
    }

    fn push_malformed(&mut self, kind: TokenKind, start: Position, problem: Problem) {
        let span = self.span_from(start);
        self.report(problem, span);
        self.tokens.push(Token {
            kind,
            span,
            is_malformed: true,
        });
    }

    fn report(&mut self, problem: Problem, span: Span) {
        self.diagnostics.push(Diagnostic { problem, span });
    }
}

fn keyword_or_name(text: String) -> TokenKind {
    match text.as_str() {
        "initial" => TokenKind::Initial,
        "state" => TokenKind::State,
        "define" => TokenKind::Define,
        "self" => TokenKind::SelfKeyword,
        "L" => TokenKind::Left,
        "R" => TokenKind::Right,
        _ => TokenKind::Identifier(text),
    }
}

fn is_space(character: char) -> bool {
    matches!(character, ' ' | '\n' | '\r' | '\t' | '\u{b}' | '\u{c}')
}

fn is_line_break(character: char) -> bool {
    matches!(character, '\n' | '\r')
}

fn is_name_start(character: char) -> bool {
    character == '_' || character.is_ascii_alphabetic()
}

fn is_name_part(character: char) -> bool {
    character == '_' || character.is_ascii_alphanumeric()
}

fn is_delimiter(character: char) -> bool {
    matches!(character, '{' | '}' | '/' | ',' | '-' | '#')
}

fn is_illegal(character: char) -> bool {
    !is_space(character)
        && !is_name_start(character)
        && !is_delimiter(character)
        && character != '\''
}
