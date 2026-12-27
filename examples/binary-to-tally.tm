# Turns a binary number into tally marks.
  It takes one from the number and adds a mark, until the number is zero #
define blank ' '
define mark '|'

initial state start {
    '0' / '0', R -> self
    '1' / '1', R -> self
    blank / '=', L -> take_one
}

# Subtract one from the number #
state take_one {
    '0' / '1', L -> self
    '1' / '0', R -> add_mark
    blank / blank, R -> clean
}

# Add a mark at the end #
state add_mark {
    '0' / '0', R -> self
    '1' / '1', R -> self
    '=' / '=', R -> self
    mark / mark, R -> self
    blank / mark, L -> back
}

state back {
    mark / mark, L -> self
    '=' / '=', L -> take_one
}

# Nothing is left to take. Erase what remains of the number #
state clean {
    '1' / blank, R -> self
    '=' / blank, R -> done
}

state done {
}
