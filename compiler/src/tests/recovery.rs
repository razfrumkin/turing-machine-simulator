//! One mistake gives one error, and separate mistakes are all found.

use super::{assert_problem, problems};
use crate::{Expected, Problem};

fn unexpected(expected: Expected) -> Problem {
    Problem::UnexpectedToken { expected }
}

#[test]
fn a_broken_case_does_not_affect_the_next_one() {
    let source = "initial state a {
        '1' '1', R -> self
        '2' / '2' R -> self
        '3' / '3', R ->
        '4' / '4', R self
        '5' / '5', R -> missing
    }";

    assert_eq!(
        problems(source),
        [
            (unexpected(Expected::Slash), "'1'".to_owned()),
            (unexpected(Expected::Comma), "R".to_owned()),
            (unexpected(Expected::Target), "'4'".to_owned()),
            (unexpected(Expected::Arrow), "self".to_owned()),
            (
                Problem::UnknownState {
                    name: "missing".to_owned()
                },
                "missing".to_owned()
            ),
        ]
    );
}

#[test]
fn a_missing_target_is_not_taken_from_the_next_case() {
    assert_problem(
        "define x '1' initial state a { '0' / '0', R -> x / x, R -> self }",
        unexpected(Expected::Target),
        "x",
    );
}

#[test]
fn a_broken_declaration_does_not_make_its_name_unknown() {
    let uses_b = "initial state a { '1' / '1', R -> b }";

    assert_problem(
        &format!("{uses_b} stat b {{}}"),
        unexpected(Expected::Declaration),
        "stat",
    );
    assert_problem(
        &format!("{uses_b} state b '2' / '2', R -> self }}"),
        unexpected(Expected::OpenBrace),
        "'2'",
    );
    assert_problem(
        "define x 'ab' initial state a { x / x, R -> self }",
        Problem::CharacterTooLong,
        "'ab'",
    );
}

#[test]
fn a_dash_in_a_state_name_is_one_error() {
    assert_problem(
        "initial state my-state { '1' / '1', R -> self }",
        Problem::IncompleteArrow,
        "-",
    );
}

#[test]
fn an_unclosed_comment_hides_nothing_else() {
    assert_problem(
        "initial state a { '1' / '1', R -> b # note } state b {}",
        Problem::UnclosedComment,
        "#",
    );
}

#[test]
fn a_missing_brace_does_not_break_the_next_state() {
    assert_problem(
        "initial state a { '1' / '1', R -> b
        state b { '1' / '1', R -> self }",
        unexpected(Expected::CloseBrace),
        "state",
    );
}

#[test]
fn cases_are_still_checked_when_the_state_name_is_missing() {
    assert_eq!(
        problems("initial state { '1' '1', R -> self }"),
        [
            (unexpected(Expected::StateName), "{".to_owned()),
            (unexpected(Expected::Slash), "'1'".to_owned()),
        ]
    );
}

#[test]
fn every_way_of_cutting_a_program_short_ends_with_an_error() {
    let source = "define x '1' initial state a { x / '😀', R -> b } state b { # c # }";
    let last = source.chars().count();

    for length in 0..last {
        let cut: String = source.chars().take(length).collect();
        let is_whole_program = cut.trim_end().ends_with('}') && !cut.contains("state b");

        if !is_whole_program {
            assert!(!problems(&cut).is_empty(), "in {cut:?}");
        }
    }
}
