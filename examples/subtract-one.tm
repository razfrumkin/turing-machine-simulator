# Subtracts one from a binary number #
define blank ' '

initial state right {
    '0' / '0', R -> self
    '1' / '1', R -> self
    blank / blank, L -> borrow
}

# A 0 becomes 1 and borrows from the digit before it #
state borrow {
    '0' / '1', L -> self
    '1' / '0', L -> done
}

state done {
}
