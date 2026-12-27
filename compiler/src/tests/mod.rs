mod errors;
mod language;
mod positions;
mod recovery;
mod syntax;

use crate::{CompileResult, Diagnostic, Machine, Problem, compile};

fn machine(source: &str) -> Machine {
    match compile(source) {
        CompileResult::Success { machine } => machine,
        CompileResult::Failure { diagnostics } => {
            panic!("expected {source:?} to compile, got {diagnostics:#?}")
        }
    }
}

fn diagnostics(source: &str) -> Vec<Diagnostic> {
    match compile(source) {
        CompileResult::Success { .. } => panic!("expected {source:?} not to compile"),
        CompileResult::Failure { diagnostics } => diagnostics,
    }
}

/// Each problem with the exact piece of source it points at.
fn problems(source: &str) -> Vec<(Problem, String)> {
    let units: Vec<u16> = source.encode_utf16().collect();

    diagnostics(source)
        .into_iter()
        .map(|Diagnostic { problem, span }| {
            let text = &units[span.start as usize..span.end as usize];

            (problem, String::from_utf16(text).unwrap())
        })
        .collect()
}

/// Checks that a source has exactly one problem, and where it is.
fn assert_problem(source: &str, problem: Problem, text: &str) {
    assert_eq!(
        problems(source),
        [(problem, text.to_owned())],
        "in {source:?}"
    );
}
