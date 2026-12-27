# Moves every 0 in front of every 1 #
define blank ' '

# Skip the 0s that are already in place #
initial state skip_zeros {
    '0' / '0', R -> self
    '1' / '1', R -> find_zero
    blank / blank, L -> done
}

# A 0 after a 1 is out of place, so write a 1 there #
state find_zero {
    '1' / '1', R -> self
    '0' / '1', L -> back
    blank / blank, L -> done
}

# Go back to the first 1 #
state back {
    '1' / '1', L -> self
    '0' / '0', R -> place_zero
    blank / blank, R -> place_zero
}

# The 0 belongs here #
state place_zero {
    '1' / '0', R -> skip_zeros
}

state done {
}
