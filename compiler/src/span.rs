use serde::Serialize;
use tsify::Tsify;

/// A piece of the source. `start` and `end` count UTF-16 units, as JavaScript
/// does. `line` and `column` are for people: they start at 1, and a column is
/// one code point.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
pub struct Span {
    pub start: u32,
    pub end: u32,
    pub line: u32,
    pub column: u32,
}

impl Span {
    pub fn to(self, last: Self) -> Self {
        Self {
            end: last.end,
            ..self
        }
    }
}
