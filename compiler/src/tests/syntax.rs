use crate::{SyntaxKind, tokenize};

/// Each colored piece of the source, with its kind.
fn pieces(source: &str) -> Vec<(SyntaxKind, String)> {
    let units: Vec<u16> = source.encode_utf16().collect();

    tokenize(source)
        .tokens
        .into_iter()
        .map(|token| {
            let text = &units[token.span.start as usize..token.span.end as usize];

            (token.kind, String::from_utf16(text).unwrap())
        })
        .collect()
}

#[test]
fn classifies_everything_that_has_a_color() {
    let blank = SyntaxKind::Constant { symbol: ' ' };
    let expected = [
        (SyntaxKind::Comment, "#😀\n#"),
        (SyntaxKind::Keyword, "define"),
        (blank, "blank"),
        (SyntaxKind::Character, "' '"),
        (SyntaxKind::Keyword, "initial"),
        (SyntaxKind::Keyword, "state"),
        (SyntaxKind::Character, "'1'"),
        (blank, "blank"),
        (SyntaxKind::Keyword, "L"),
        (SyntaxKind::Keyword, "self"),
    ]
    .map(|(kind, text)| (kind, text.to_owned()));

    assert_eq!(
        pieces("#😀\n# define blank ' ' initial state a { '1' / blank, L -> self }"),
        expected
    );
}

#[test]
fn knows_a_constant_before_its_definition() {
    assert_eq!(
        pieces("x define x '1'")[0],
        (SyntaxKind::Constant { symbol: '1' }, "x".to_owned())
    );
}

#[test]
fn uses_the_first_of_two_definitions() {
    assert_eq!(
        pieces("define x '1' define x '2' x").last().unwrap().0,
        SyntaxKind::Constant { symbol: '1' }
    );
}

#[test]
fn colors_unfinished_code() {
    assert_eq!(
        pieces("state # open"),
        [
            (SyntaxKind::Keyword, "state".to_owned()),
            (SyntaxKind::Comment, "# open".to_owned()),
        ]
    );
}
