# Counts up in binary and never halts. Press Pause to stop it #
define blank ' '

initial state right {
    '0' / '0', R -> self
    '1' / '1', R -> self
    blank / blank, L -> add_one
}

state add_one {
    '1' / '0', L -> self
    '0' / '1', R -> right
    blank / '1', R -> right
}
