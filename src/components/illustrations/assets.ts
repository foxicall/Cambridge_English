/** Build-time validation uses the same identifiers as the illustration components. */
export const photographs: readonly string[] = ['robot', 'painting', 'picnic']
const scenes = ['robot', 'painting', 'picnic', 'market', 'library', 'garden', 'sport', 'concert'] as const
const registry = {
  difference: ['park', 'beach', 'farm', 'kitchen', 'camp', 'aquarium', 'classroom', 'garden', 'stadium', 'station'],
  story: ['hat', 'cake', 'puppy', 'biscuits', 'rain', 'boat', 'book', 'plant', 'medal', 'suitcase'],
  discussion: [
    'Science', 'Drama', 'Tennis', 'Art', 'Music',
    'Swimming', 'A picnic', 'Cycling', 'A film', 'Reading',
    'Pizza', 'Fruit salad', 'Sandwiches', 'Cake', 'Ice cream',
    'The zoo', 'The beach', 'A museum', 'The park', 'The cinema',
    'A football', 'A camera', 'A guitar', 'A book', 'A bike',
    'Recycling', 'A bench', 'A board game', 'Peer support',
    'A robot', 'Football', 'A garden', 'A market', 'The library', 'A computer', 'A bus',
    'A play', 'A concert', 'A sports day', 'An art show',
  ],
  card: [
    'Science club', 'Art club', 'Swimming club', 'Tennis club', 'Music club', 'Drama club',
    'Cooking club', 'Baking club', 'Camping club', 'Walking club', 'Sailing club',
    'Fishing club', 'Reading club', 'Writing club', 'Gardening club', 'Nature club', 'Football club', 'Cycling club', 'Photography club', 'Chess club',
  ],
  photo: scenes,
  comparison: scenes,
  selection: [
    'rehearsal', 'workshop', 'rowing', 'library', 'forest', 'gallery',
    'market', 'mural', 'stage', 'lab', 'garden', 'camera', 'orchestra',
    'crew', 'robot', 'archive', 'museum', 'coast', 'streetfood', 'sculpture', 'dance',
  ],
  topic: [],
} as const

type Kind = keyof typeof registry
export type Asset<K extends Kind> = typeof registry[K][number]
export const assets: Record<Kind, readonly string[]> = registry
