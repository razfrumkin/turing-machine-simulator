use super::machine;
use crate::Direction;

fn symbols(source: &str) -> Vec<(char, char)> {
    machine(source).states[0]
        .cases
        .iter()
        .map(|case| (case.read, case.write))
        .collect()
}

#[test]
fn builds_a_machine_from_states_cases_and_constants() {
    let machine = machine(
        "define blank ' '
        initial state right { '1' / '0', R -> self  blank / blank, L -> done }
        state done {}",
    );

    assert_eq!(machine.initial_state, "right");
    assert_eq!(machine.states.len(), 2);
    assert_eq!(machine.states[1].name, "done");
    assert!(machine.states[1].cases.is_empty());

    let [first, second] = machine.states[0].cases.as_slice() else {
        panic!("expected two cases");
    };
    assert_eq!((first.read, first.write), ('1', '0'));
    assert_eq!(first.direction, Direction::Right);
    assert_eq!(first.target, "right");
    assert_eq!((second.read, second.write), (' ', ' '));
    assert_eq!(second.direction, Direction::Left);
    assert_eq!(second.target, "done");
}

#[test]
fn compiles_every_bundled_example() {
    let examples = [
        (include_str!("../../../examples/add-one.tm"), "right", 3),
        (include_str!("../../../examples/copy-string.tm"), "each", 6),
        (include_str!("../../../examples/even-or-odd.tm"), "even", 5),
        (include_str!("../../../examples/unary-addition.tm"), "q0", 6),
    ];

    for (source, initial_state, state_count) in examples {
        let machine = machine(source);

        assert_eq!(machine.initial_state, initial_state);
        assert_eq!(machine.states.len(), state_count);
    }
}

#[test]
fn allows_names_to_be_used_before_they_are_declared() {
    let machine = machine("initial state a { x / x, R -> b } state b {} define x '1'");

    assert_eq!(machine.states[0].cases[0].target, "b");
    assert_eq!(machine.states[0].cases[0].read, '1');
}

#[test]
fn ignores_whitespace_and_comments() {
    let spread_out = "#a#initial#b\nc#state\r\n\ta\u{b}{\u{c}'1'/'1'\n,R\n->\nself}#d#";

    assert_eq!(symbols(spread_out), [('1', '1')]);
    assert_eq!(symbols("initial state a{'1'/'1',R->self}"), [('1', '1')]);
}

#[test]
fn allows_syntax_characters_and_line_breaks_as_symbols() {
    assert_eq!(
        symbols("initial state a { '#' / ''', R -> self '\n' / '/', R -> self }"),
        [('#', '\''), ('\n', '/')]
    );
}

#[test]
fn allows_emoji_and_other_languages_as_symbols() {
    assert_eq!(
        symbols("initial state a { '😀' / 'א', R -> self }"),
        [('😀', 'א')]
    );
}

#[test]
fn allows_names_that_are_built_into_javascript() {
    let machine = machine("initial state constructor {} state toString {} state __proto__ {}");

    assert_eq!(machine.initial_state, "constructor");
    assert_eq!(machine.states.len(), 3);
}

#[test]
fn allows_reserved_words_inside_longer_names() {
    let machine = machine("initial state state_1 {} state Left {} state selfish {} state _ {}");

    assert_eq!(machine.states.len(), 4);
}
