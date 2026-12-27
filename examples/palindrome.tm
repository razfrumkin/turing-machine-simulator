# Does a word of a and b read the same backwards? Leaves Y or N.
  It compares the first and last letters, erases them, and repeats #
define blank ' '

initial state first {
    'a' / blank, R -> find_end_a
    'b' / blank, R -> find_end_b
    blank / 'Y', R -> done
}

# The first letter was a #
state find_end_a {
    'a' / 'a', R -> self
    'b' / 'b', R -> self
    blank / blank, L -> expect_a
}

# The first letter was b #
state find_end_b {
    'a' / 'a', R -> self
    'b' / 'b', R -> self
    blank / blank, L -> expect_b
}

# A blank here means it was the middle letter #
state expect_a {
    'a' / blank, L -> back
    'b' / blank, L -> reject
    blank / 'Y', R -> done
}

state expect_b {
    'b' / blank, L -> back
    'a' / blank, L -> reject
    blank / 'Y', R -> done
}

state back {
    'a' / 'a', L -> self
    'b' / 'b', L -> self
    blank / blank, R -> first
}

# Erase the letters that are left #
state reject {
    'a' / blank, L -> self
    'b' / blank, L -> self
    blank / 'N', R -> done
}

state done {
}
