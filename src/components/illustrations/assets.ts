/** Build-time validation uses the same identifiers as the illustration components. */
const registry = {
  difference: ['park', 'beach', 'farm'],
  story: ['hat', 'cake', 'puppy'],
  discussion: [
    'Science', 'Drama', 'Tennis', 'Art', 'Music',
    'Swimming', 'A picnic', 'Cycling', 'A film', 'Reading',
    'Pizza', 'Fruit salad', 'Sandwiches', 'Cake', 'Ice cream',
    'The zoo', 'The beach', 'A museum', 'The park', 'The cinema',
    'A football', 'A camera', 'A guitar', 'A book', 'A bike',
    'A play', 'A concert', 'A sports day', 'An art show',
  ],
  card: ['Science club', 'Art club', 'Swimming club', 'Tennis club', 'Music club', 'Drama club'],
  photo: ['robot', 'painting', 'picnic'],
} as const

type Kind = keyof typeof registry
export type Asset<K extends Kind> = typeof registry[K][number]
export const assets: Record<Kind, readonly string[]> = registry
