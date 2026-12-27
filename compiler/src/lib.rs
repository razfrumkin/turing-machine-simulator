//! Compiler for the Turing machine language.

mod analyzer;
mod ast;
mod diagnostic;
mod lexer;
mod machine;
mod parser;
mod span;
mod syntax;
#[cfg(test)]
mod tests;
mod token;
mod wasm;

use serde::Serialize;
use tsify::Tsify;

pub use diagnostic::{Diagnostic, Expected, Problem};
pub use machine::{Case, Direction, Machine, State};
pub use span::Span;
pub use syntax::{Syntax, SyntaxKind, SyntaxToken, tokenize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum CompileResult {
    Success { machine: Machine },
    Failure { diagnostics: Vec<Diagnostic> },
}

pub fn compile(source: &str) -> CompileResult {
    let mut diagnostics = Vec::new();
    let tokens = lexer::lex(source, &mut diagnostics);
    let program = parser::parse(tokens, &mut diagnostics);
    let machine = analyzer::analyze(&program, &mut diagnostics);

    match machine {
        Some(machine) if diagnostics.is_empty() => CompileResult::Success { machine },
        _ => {
            diagnostics.sort_by_key(|diagnostic| diagnostic.span.start);

            CompileResult::Failure { diagnostics }
        }
    }
}
