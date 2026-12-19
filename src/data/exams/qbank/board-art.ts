import { assets, type Asset } from '@/components/illustrations/assets'

// IDs describe the art independently of the captions used for a particular task.
const originals = [
  'Binoculars', 'Railway', 'Ferry', 'Tram', 'Telescope', 'Forecast', 'Microphone', 'Interview',
  'Birdhouse', 'Pond', 'Postcard', 'Shell pendant', 'Mug', 'Map', 'Photo print',
  'Woolly hat', 'Mittens', 'Flask', 'Waves', 'Sunset', 'Bridge', 'Vase', 'Bouquet',
  'Table tennis', 'Orchard', 'Mural', 'Drums', 'Violin', 'Keyboard',
  'Aquarium', 'Soup', 'Compost', 'Lighthouse', 'Rock pool', 'Castle',
] as const
export type OriginalOption = typeof originals[number]
export type OptionId = OriginalOption | Asset<'discussion'> | Asset<'card'>
export const optionIds: readonly string[] = [...originals, ...assets.discussion, ...assets.card]
