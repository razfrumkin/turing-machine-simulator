use serde::Serialize;
use tsify::Tsify;

use crate::span::Span;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct Diagnostic {
    pub problem: Problem,
    pub span: Span,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum Problem {
    IllegalCharacter {
        text: String,
    },
    UnclosedComment,
    UnclosedCharacter,
    EmptyCharacter,
    CharacterTooLong,
    IncompleteArrow,

    /// An empty span means the code ended too early.
    UnexpectedToken {
        expected: Expected,
    },

    DuplicateName {
        name: String,
    },
    DuplicateCase {
        symbol: char,
    },
    UnknownState {
        name: String,
    },
    UnknownConstant {
        name: String,
    },
    MissingInitialState,
    MultipleInitialStates,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "camelCase")]
pub enum Expected {
    Declaration,
    StateKeyword,
    StateName,
    ConstantName,
    ConstantValue,
    OpenBrace,
    CloseBrace,
    CaseOrCloseBrace,
    Slash,
    WriteSymbol,
    Comma,
    Direction,
    Arrow,
    Target,
}
