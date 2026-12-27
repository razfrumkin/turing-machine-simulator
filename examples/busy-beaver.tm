# The busy beaver with four states. It starts on an empty tape.
  No machine this small, with only these two symbols, runs longer and
  still halts: it takes 107 steps and leaves 13 ones #
define blank ' '

initial state a {
    blank / '1', R -> b
    '1' / '1', L -> b
}

state b {
    blank / '1', L -> a
    '1' / blank, L -> c
}

state c {
    blank / '1', R -> halt
    '1' / '1', L -> d
}

state d {
    blank / '1', R -> self
    '1' / blank, R -> a
}

state halt {
}
