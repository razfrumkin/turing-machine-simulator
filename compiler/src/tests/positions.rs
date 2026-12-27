use super::{diagnostics, machine};
use crate::Span;

#[test]
fn counts_lines_for_every_kind_of_line_break() {
    for line_break in ["\n", "\r\n", "\r"] {
        let source = format!("initial state a {{}}{line_break}{line_break}  @");
        let span = diagnostics(&source)[0].span;

        assert_eq!((span.line, span.column), (3, 3), "for {line_break:?}");
    }
}

#[test]
fn counts_offsets_in_utf16_units_and_columns_in_code_points() {
    assert_eq!(
        diagnostics("#😀# @")[0].span,
        Span {
            start: 5,
            end: 6,
            line: 1,
            column: 5,
        }
    );
}

#[test]
fn gives_each_case_the_span_of_its_source() {
    let source = "initial state a {\n  '1' / '1', R -> self\n}";
    let span = machine(source).states[0].cases[0].span;

    assert_eq!(
        &source[span.start as usize..span.end as usize],
        "'1' / '1', R -> self"
    );
    assert_eq!((span.line, span.column), (2, 3));
}
