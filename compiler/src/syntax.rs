//! What the editor needs to color the code. Names of states and punctuation
//! are left out, because they look like plain text.

use std::collections::HashMap;

use serde::Serialize;
use tsify::Tsify;

use crate::lexer;
use crate::span::Span;
use crate::token::{Token, TokenKind};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct Syntax {
    pub tokens: Vec<SyntaxToken>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct SyntaxToken {
    pub kind: SyntaxKind,
    pub span: Span,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum SyntaxKind {
    Comment,
    Keyword,
    Character,
    Constant { symbol: char },
}

/// Works on any text, because code is colored while it's still being typed.
pub fn tokenize(source: &str) -> Syntax {
    let tokens = lexer::lex(source, &mut Vec::new());
    let constants = find_constants(&tokens.list);
    let comments = tokens.comments.iter().map(|span| SyntaxToken {
        kind: SyntaxKind::Comment,
        span: *span,
    });
    let code = tokens.list.iter().filter_map(|token| {
        Some(SyntaxToken {
            kind: classify(&token.kind, &constants)?,
            span: token.span,
        })
    });

    let mut tokens: Vec<_> = comments.chain(code).collect();
    tokens.sort_by_key(|token| token.span.start);

    Syntax { tokens }
}

fn find_constants(tokens: &[Token]) -> HashMap<&str, char> {
    let mut constants = HashMap::new();

    for window in tokens.windows(3) {
        if let [define, name, value] = window
            && define.kind == TokenKind::Define
            && let TokenKind::Identifier(name) = &name.kind
            && let TokenKind::Character(Some(symbol)) = value.kind
        {
            // The first definition wins, as it does when compiling.
            constants.entry(name.as_str()).or_insert(symbol);
        }
    }

    constants
}

fn classify(kind: &TokenKind, constants: &HashMap<&str, char>) -> Option<SyntaxKind> {
    match kind {
        TokenKind::Character(_) => Some(SyntaxKind::Character),
        TokenKind::Identifier(name) => constants
            .get(name.as_str())
            .map(|symbol| SyntaxKind::Constant { symbol: *symbol }),
        TokenKind::Initial
        | TokenKind::State
        | TokenKind::Define
        | TokenKind::SelfKeyword
        | TokenKind::Left
        | TokenKind::Right => Some(SyntaxKind::Keyword),
        TokenKind::OpenBrace
        | TokenKind::CloseBrace
        | TokenKind::Slash
        | TokenKind::Comma
        | TokenKind::Arrow
        | TokenKind::Illegal
        | TokenKind::EndOfFile => None,
    }
}
