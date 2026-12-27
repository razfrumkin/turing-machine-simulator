# Does every bracket have a partner? Leaves Y or N.
  It crosses out each closing bracket together with its opening one #
define blank ' '
define crossed 'x'

initial state find_closing {
    '(' / '(', R -> self
    crossed / crossed, R -> self
    ')' / crossed, L -> find_opening
    blank / blank, L -> check
}

# The nearest opening bracket is its partner #
state find_opening {
    crossed / crossed, L -> self
    '(' / crossed, R -> find_closing
    blank / blank, R -> reject
}

# Every closing bracket has a partner. Is an opening one left? #
state check {
    crossed / blank, L -> self
    '(' / blank, L -> erase_left
    blank / 'Y', R -> done
}

state erase_left {
    '(' / blank, L -> self
    crossed / blank, L -> self
    blank / 'N', R -> done
}

state reject {
    '(' / blank, R -> self
    ')' / blank, R -> self
    crossed / blank, R -> self
    blank / 'N', R -> done
}

state done {
}
