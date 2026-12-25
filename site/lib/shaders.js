// The twenty-four shaders: [name, family, what you see]
export const SHADERS = {
  marbles: ['Marbles', 'Glass', 'Glass marbles with a twist of colour inside roll past each other.'],
  bangles: ['Bangles', 'Glass', 'Rows of glass bangles sway and catch the light.'],
  prism: ['Prism', 'Glass', 'White light goes into a prism and comes out as a fan of colour.'],
  bubbles: ['Bubbles', 'Glass', 'Soap bubbles float up with oily colour on their skin.'],
  chai: ['Chai', 'Smoke', 'Steam curls off a hot cup of tea.'],
  monsoon: ['Monsoon', 'Smoke', 'Heavy clouds, slanting rain and a soft flash of lightning.'],
  silk: ['Silk', 'Smoke', 'A sheet of silk folds over itself, slowly.'],
  ebru: ['Ebru', 'Smoke', 'Paint drifts on water, as in Turkish paper marbling.'],
  aurora: ['Aurora', 'Light', 'Green and violet curtains of light over dark hills.'],
  lanterns: ['Lanterns', 'Light', 'Paper lanterns rise into a purple night.'],
  eclipse: ['Eclipse', 'Light', 'The sun hides behind the moon and one bead of light runs round the edge.'],
  jali: ['Jali', 'Light', 'Sun moves behind a carved stone screen of eight-pointed stars.'],
  kites: ['Basant', 'Paper', 'Paper kites pull on their strings above the rooftops.'],
  origami: ['Origami', 'Paper', 'Folded paper, with every crease rising and falling.'],
  truckart: ['Truck art', 'Paper', 'Painted petals turn against each other, like the panel of a Pakistani truck.'],
  ralli: ['Ralli', 'Paper', 'A patchwork quilt from Sindh. Its patches turn, one at a time.'],
  cubes: ['Cubes', 'Blocks', 'Stacked cubes swell and shrink as a wave goes by.'],
  stepwell: ['Stepwell', 'Blocks', 'Stone stairs go down to green water while the sun moves round.'],
  bricks: ['Bricks', 'Blocks', 'Bricks push out of a wall and slide back in.'],
  honey: ['Honey', 'Blocks', 'Honeycomb cells fill up and empty again.'],
  fireflies: ['Fireflies', 'Particles', 'Fireflies blink over long grass at dusk.'],
  starlings: ['Starlings', 'Particles', 'A flock of birds folds and turns in front of the setting sun.'],
  sparkler: ['Sparkler', 'Particles', 'A sparkler throws hot sparks into the dark.'],
  puddle: ['Neon puddle', 'Particles', 'Rain rings bend the neon signs in a wet street.'],
}
export const FAMILIES = [...new Set(Object.values(SHADERS).map(s => s[1]))]
/** What each `shape` is called on the page. */
export const LOOKS = { Pixels: 'square', Dots: 'dot', Letters: 'glyph' }
