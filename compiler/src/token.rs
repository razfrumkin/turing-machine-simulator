use crate::span::Span;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Token {
    pub kind: TokenKind,
    pub span: Span,
    /// The lexer already reported a problem here, so the parser stays quiet.
    pub is_malformed: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum TokenKind {
    /// `None` when the quotes don't hold exactly one symbol.
    Character(Option<char>),
    Identifier(String),
    Initial,
    State,
    Define,
    SelfKeyword,
    Left,
    Right,
    OpenBrace,
    CloseBrace,
    Slash,
    Comma,
    Arrow,
    Illegal,
    EndOfFile,
}

pub struct Tokens {
    pub list: Vec<Token>,
    pub end: Token,
    /// Only for coloring. The parser never sees them.
    pub comments: Vec<Span>,
}
