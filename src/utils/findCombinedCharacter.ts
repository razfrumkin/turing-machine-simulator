/**
 * Finds the first character made of several code points, such as a family emoji.
 * It would be split over several cells, so it can't go on the tape.
 */
export const findCombinedCharacter = (text: string): string | null => {
  const characters = Array.from(
    new Intl.Segmenter().segment(text),
    ({ segment }) => segment,
  );

  return (
    characters.find((character) => Array.from(character).length > 1) ?? null
  );
};
