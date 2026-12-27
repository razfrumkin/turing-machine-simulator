use crate::machine::Direction;
use crate::span::Span;

pub struct Program {
    pub constants: Vec<ConstantNode>,
    pub states: Vec<StateNode>,
    /// False when a broken declaration may have hidden a name. Reporting names
    /// as missing would then blame the user twice for one mistake.
    pub has_all_names: bool,
}

pub struct Name {
    pub text: String,
    pub span: Span,
}

pub struct ConstantNode {
    pub name: Name,
    pub value: Option<char>,
}

pub struct StateNode {
    pub initial: Option<Span>,
    pub name: Option<Name>,
    pub cases: Vec<CaseNode>,
}

pub struct CaseNode {
    pub read: SymbolNode,
    pub write: SymbolNode,
    pub direction: Direction,
    pub target: TargetNode,
    pub span: Span,
}

pub enum SymbolNode {
    Literal { value: Option<char>, span: Span },
    Constant(Name),
}

impl SymbolNode {
    pub fn span(&self) -> Span {
        match self {
            Self::Literal { span, .. } => *span,
            Self::Constant(name) => name.span,
        }
    }
}

pub enum TargetNode {
    Itself(Span),
    State(Name),
}

impl TargetNode {
    pub fn span(&self) -> Span {
        match self {
            Self::Itself(span) => *span,
            Self::State(name) => name.span,
        }
    }
}
