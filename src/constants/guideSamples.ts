/** Every sample is a whole program, so it can be copied and run as it is. */
export const GUIDE_SAMPLES = {
  flip: `initial state flip {
    '1' / '0', R -> self
    '0' / '1', R -> self
}`,
  addMark: `initial state find_end {
    '1' / '1', R -> self
    ' ' / '1', R -> done
}

state done {}`,
  constant: `define blank ' '
define mark '1'

initial state erase {
    mark / blank, R -> self
}`,
  comment: `# Moves to the end of a row of ones.
  A comment can have several lines. #
initial state walk {
    '1' / '1', R -> self # keep going #
}`,
} as const;
