use super::{assert_problem, problems};
use crate::{Expected, Problem};

fn assert_expected(source: &str, expected: Expected, text: &str) {
    assert_problem(source, Problem::UnexpectedToken { expected }, text);
}

/// Wraps one case in a program that is otherwise correct.
fn with_case(case: &str) -> String {
    format!("initial state a {{ {case} }}")
}

#[test]
fn reports_illegal_characters() {
    let illegal = |text: &str| Problem::IllegalCharacter {
        text: text.to_owned(),
    };

    assert_problem("initial state a {} @", illegal("@"), "@");
    assert_problem(&with_case("'1' / '1', R => self"), illegal("=>"), "=>");
    assert_problem(&with_case("10 / '1', R -> self"), illegal("10"), "10");
}

#[test]
fn reports_an_unclosed_comment() {
    assert_problem("initial state a {} # note", Problem::UnclosedComment, "#");
}

#[test]
fn reports_an_unclosed_character() {
    let unclosed = Problem::UnclosedCharacter;

    assert_problem(&with_case("'1 / '0', R -> self"), unclosed.clone(), "'1");
    assert_problem(&with_case("'1' / '0, R -> self"), unclosed.clone(), "'0");
    assert_problem("initial state a {} define x '", unclosed.clone(), "'");
    assert_problem("define x '\ninitial state a {}", unclosed, "'");
}

#[test]
fn reports_an_empty_character() {
    assert_problem(
        &with_case("'' / '1', R -> self"),
        Problem::EmptyCharacter,
        "''",
    );
}

#[test]
fn reports_more_than_one_code_point_in_a_character() {
    let too_long = Problem::CharacterTooLong;

    assert_problem(
        &with_case("'ab' / '1', R -> self"),
        too_long.clone(),
        "'ab'",
    );
    assert_problem(
        &with_case("'a b' / '1', R -> self"),
        too_long.clone(),
        "'a b'",
    );
    assert_problem(&with_case("'👨‍👩‍👧' / '1', R -> self"), too_long, "'👨‍👩‍👧'");
}

#[test]
fn reports_a_dash_that_is_not_an_arrow() {
    assert_problem(
        &with_case("'1' / '1', R - self"),
        Problem::IncompleteArrow,
        "-",
    );
}

#[test]
fn reports_each_missing_part_of_a_case() {
    let cases = [
        ("/ '1', R -> self", Expected::CaseOrCloseBrace, "/"),
        ("'1' '1', R -> self", Expected::Slash, "'1'"),
        ("'1' / , R -> self", Expected::WriteSymbol, ","),
        ("'1' / '1' R -> self", Expected::Comma, "R"),
        ("'1' / '1', -> self", Expected::Direction, "->"),
        ("'1' / '1', R self", Expected::Arrow, "self"),
        ("'1' / '1', R ->", Expected::Target, "}"),
    ];

    for (case, expected, text) in cases {
        assert_expected(&with_case(case), expected, text);
    }
}

#[test]
fn reports_each_missing_part_of_a_declaration() {
    assert_expected("initial state a {} b", Expected::Declaration, "b");
    assert_expected("initial a {}", Expected::StateKeyword, "a");
    assert_expected("initial state {}", Expected::StateName, "{");
    assert_expected("initial state a }", Expected::OpenBrace, "}");
    assert_expected(
        "initial state a {} define '1'",
        Expected::ConstantName,
        "'1'",
    );
    assert_expected("initial state a {} define x", Expected::ConstantValue, "");
}

#[test]
fn reports_a_missing_closing_brace() {
    assert_expected("initial state a {", Expected::CloseBrace, "");
    assert_expected(
        "initial state a { state b {}",
        Expected::CloseBrace,
        "state",
    );
}

#[test]
fn reports_reserved_words_used_as_names() {
    assert_expected("initial state self {}", Expected::StateName, "self");
    assert_expected(
        "initial state a {} define L '1'",
        Expected::ConstantName,
        "L",
    );
    assert_expected(
        &with_case("'1' / '1', R -> state"),
        Expected::Target,
        "state",
    );
}

#[test]
fn reports_a_duplicate_name() {
    let duplicate = Problem::DuplicateName {
        name: "a".to_owned(),
    };

    assert_problem("initial state a {} state a {}", duplicate.clone(), "a");
    assert_problem("initial state a {} define a '1'", duplicate.clone(), "a");
    assert_problem(
        "define a '1' define a '2' initial state b {}",
        duplicate,
        "a",
    );
}

#[test]
fn reports_a_duplicate_case_even_through_a_constant() {
    let duplicate = Problem::DuplicateCase { symbol: '1' };

    assert_problem(
        &with_case("'1' / '1', R -> self '1' / '0', L -> self"),
        duplicate.clone(),
        "'1'",
    );
    assert_problem(
        "define one '1' initial state a { '1' / '1', R -> self one / '0', L -> self }",
        duplicate,
        "one",
    );
}

#[test]
fn reports_unknown_names() {
    let state = |name: &str| Problem::UnknownState {
        name: name.to_owned(),
    };
    let constant = |name: &str| Problem::UnknownConstant {
        name: name.to_owned(),
    };

    assert_problem(&with_case("'1' / '1', R -> b"), state("b"), "b");
    assert_problem(&with_case("x / '1', R -> self"), constant("x"), "x");
    assert_eq!(
        problems(&with_case("x / y, R -> z")),
        [
            (constant("x"), "x".to_owned()),
            (constant("y"), "y".to_owned()),
            (state("z"), "z".to_owned()),
        ]
    );
}

#[test]
fn keeps_states_and_constants_apart() {
    assert_problem(
        &with_case("a / '1', R -> self"),
        Problem::UnknownConstant {
            name: "a".to_owned(),
        },
        "a",
    );
    assert_problem(
        "define x '1' initial state a { '1' / '1', R -> x }",
        Problem::UnknownState {
            name: "x".to_owned(),
        },
        "x",
    );
}

#[test]
fn reports_a_missing_initial_state() {
    assert_problem("", Problem::MissingInitialState, "");
    assert_problem("state a {}", Problem::MissingInitialState, "");
}

#[test]
fn reports_every_extra_initial_state() {
    let extra = (Problem::MultipleInitialStates, "initial".to_owned());

    assert_eq!(
        problems("initial state a {} initial state b {} initial state c {}"),
        [extra.clone(), extra]
    );
}
