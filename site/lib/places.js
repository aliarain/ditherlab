// The twenty places: [name, where it is, what you see move]
export const PLACES = {
  quaid: ['Mazar-e-Quaid', 'Karachi, Pakistan', 'The white marble tomb of Muhammad Ali Jinnah, founder of Pakistan. The flag waves and the fountains run.'],
  coast: ['Italian coast', 'Italy', 'A villa above a quiet bay. A sailboat drifts past the lighthouse.'],
  egypt: ['Giza', 'Egypt', 'The pyramids across the Nile, with a small sail on the water.'],
  kyoto: ['Kyoto', 'Japan', 'A pagoda, a red bridge and a mountain. Cherry petals fall.'],
  rome: ['Rome', 'Italy', 'The Colosseum between umbrella pines. Its arches light up at night.'],
  petra: ['Petra', 'Jordan', 'The Treasury, cut into rose-coloured rock.'],
  maya: ['Maya jungle', 'Mexico', 'A stepped pyramid that rises out of the forest.'],
  santorini: ['Santorini', 'Greece', 'White houses and blue domes that climb from the sea.'],
  agra: ['Agra', 'India', 'The Taj Mahal and its long pool. Visitors walk the garden.'],
  wall: ['Great Wall', 'China', 'The wall runs over the hills in autumn colours.'],
  castle: ['Highland castle', 'Scotland', 'A stone castle by a loch, under low cloud.'],
  venice: ['Venice', 'Italy', 'Palaces along the canal, and gondolas between them.'],
  paris: ['Paris', 'France', 'The Eiffel Tower over the Seine. It sparkles after dark.'],
  istanbul: ['Istanbul', 'Türkiye', 'Domes and minarets over the Bosphorus.'],
  holland: ['Tulip fields', 'The Netherlands', 'Rows of tulips, and windmills that turn.'],
  fjord: ['Arctic fjord', 'Norway', 'Steep snow and still water.'],
  alps: ['Alpine lake', 'The Alps', 'High peaks reflected in a cold lake.'],
  savanna: ['Savanna', 'East Africa', 'Wide grassland under acacia trees.'],
  newyork: ['New York', 'United States', 'The skyline from across the water. The windows come on at night.'],
  mars: ['Mars', '225 million km away', 'A small base on red ground.'],
}
export const NAMES = Object.fromEntries(Object.entries(PLACES).map(([k, [name]]) => [k, name]))
export const SITE = 'https://dheet.aliarain.com', REPO = 'https://github.com/aliarain/ditherlab', ALI = 'https://aliarain.com'
