# Adds two binary numbers, written like 101+11.
  It takes one from the second and adds it to the first, until none is left #
define blank ' '

initial state right {
    '0' / '0', R -> self
    '1' / '1', R -> self
    '+' / '+', R -> self
    blank / blank, L -> take_one
}

# Subtract one from the second number #
state take_one {
    '0' / '1', L -> self
    '1' / '0', L -> find_plus
    '+' / blank, R -> clean
}

state find_plus {
    '0' / '0', L -> self
    '1' / '1', L -> self
    '+' / '+', L -> add_one
}

# Add one to the first number #
state add_one {
    '1' / '0', L -> self
    '0' / '1', R -> right
    blank / '1', R -> right
}

# The second number was zero. Erase what remains of it #
state clean {
    '1' / blank, R -> self
    blank / blank, L -> done
}

state done {
}
