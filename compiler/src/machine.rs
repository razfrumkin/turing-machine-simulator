use serde::Serialize;
use tsify::Tsify;

use crate::span::Span;

/// States are a list, not an object keyed by name, so a state can safely be
/// called `constructor` in JavaScript.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "camelCase")]
pub struct Machine {
    pub initial_state: String,
    pub states: Vec<State>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct State {
    pub name: String,
    pub cases: Vec<Case>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct Case {
    pub read: char,
    pub write: char,
    pub direction: Direction,
    pub target: String,
    pub span: Span,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "camelCase")]
pub enum Direction {
    Left,
    Right,
}
