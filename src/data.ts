// Every string, price, listing and photo the site shows lives in this file.
// Swap PHOTOS for real listing photography (any URL or a file in public/images)
// and every page picks it up.

export const SITE = {
  name: 'Mara Lindqvist',
  role: 'Estate Agent',
  tagline: 'Independent estate agent for considered homes by the harbour, the old town and the river.',
  phone: '01632 960 418',
  phoneHref: 'tel:+441632960418',
  email: 'hello@maralindqvist.co.uk',
  office: ['3 Ropewalk Yard', 'Harbourside', 'Kingsport KP1 4QE'],
  hours: [
    ['Monday – Friday', '9:00 – 18:00'],
    ['Saturday', '10:00 – 16:00'],
    ['Sunday', 'Viewings by appointment'],
  ] as [string, string][],
  social: [
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
  ],
  licence: 'Member of The Property Ombudsman · Client money protected by Propertymark',
}

export const NAV_LEFT = [
  { label: 'Homes', to: '/homes' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
]
export const NAV_RIGHT = { label: 'Contact', to: '/contact' }

// ---------------------------------------------------------------------------
// Photography. The illustrated interiors (SVG) and the repo photos are
// placeholders: replace `src` with real photos of each home.
export const PHOTOS = {
  dining: { src: '/images/interior-dining.svg', alt: 'Open-plan dining room with a glass table, boucle chairs and a crystal chandelier' },
  diningWarm: { src: '/images/interior-dining-warm.svg', alt: 'Dining room in warm afternoon light' },
  living: { src: '/images/interior-living.svg', alt: 'Bright living room with a long cream sofa and oak floor' },
  livingDusk: { src: '/images/interior-living-dusk.svg', alt: 'Living room at dusk with lamps lit' },
  kitchen: { src: '/images/interior-kitchen.svg', alt: 'Kitchen with an ink-blue island and three pendant lights' },
  bedroom: { src: '/images/interior-bedroom.svg', alt: 'Calm main bedroom with a low oak bed and paired lamps' },
  townhouse: { src: '/images/exterior-townhouse.svg', alt: 'Red-brick Georgian townhouse with a navy front door' },
  villa: { src: '/images/exterior-villa.svg', alt: 'Painted detached house set behind a lawn' },
  facadeDusk: { src: '/images/exterior-dusk.svg', alt: 'Brick house front in evening light' },
  hall: { src: '/images/halcyon.jpg', alt: 'Curved limestone reception with soft daylight' },
  nook: { src: '/images/lookbook.jpg', alt: 'Reading corner with an oak bench, linen throw and lamp' },
  table: { src: '/images/hero.jpg', alt: 'Stoneware jug and cups on a linen-covered table' },
  lamp: { src: '/images/lamp.jpg', alt: 'Linen lamp shade on a brass base' },
  throw: { src: '/images/throw.jpg', alt: 'Folded wool throw' },
  vase: { src: '/images/vase.jpg', alt: 'Terracotta vase against a plaster wall' },
  candle: { src: '/images/candle.jpg', alt: 'Amber glass candle' },
  carafe: { src: '/images/carafe.jpg', alt: 'Cream ceramic carafe' },
  mugs: { src: '/images/mugs.jpg', alt: 'Two speckled stoneware mugs' },
  portrait: { src: '/images/portrait.jpg', alt: 'Mara Lindqvist in the office at Ropewalk Yard' },
} as const
export type PhotoKey = keyof typeof PHOTOS

/** Slides of the slow Ken Burns crossfade behind the home-page hero. */
export const HERO_SLIDES: PhotoKey[] = ['hall', 'dining', 'nook', 'living']

// ---------------------------------------------------------------------------
// Listings

export const AREAS = ['Harbourside', 'Old Town', 'Riverside', 'Parkhill', 'Westcliff'] as const
export type Area = (typeof AREAS)[number]

export type PlanKind = 'flat' | 'house' | 'cottage'

export type Listing = {
  slug: string
  address: string
  area: Area
  postcode: string
  price: number
  status: 'For sale' | 'Under offer' | 'New'
  type: 'Apartment' | 'Penthouse' | 'Townhouse' | 'Detached' | 'Semi-detached' | 'Cottage'
  beds: number
  baths: number
  receptions: number
  sqft: number
  tenure: 'Freehold' | 'Leasehold' | 'Share of freehold'
  epc: 'A' | 'B' | 'C' | 'D' | 'E'
  councilTax: 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
  listed: string
  photos: PhotoKey[]
  summary: string
  description: string[]
  features: string[]
  plan: PlanKind
  /** Position on the illustrated area map, 0–100 on each axis. */
  map: { x: number; y: number }
  featured?: boolean
}

export const LISTINGS: Listing[] = [
  {
    slug: '14-quay-street',
    address: '14 Quay Street',
    area: 'Harbourside',
    postcode: 'KP1 2HD',
    price: 640000,
    status: 'New',
    type: 'Townhouse',
    beds: 3,
    baths: 2,
    receptions: 2,
    sqft: 1640,
    tenure: 'Freehold',
    epc: 'C',
    councilTax: 'E',
    listed: '2026-11-02',
    photos: ['dining', 'living', 'kitchen', 'bedroom', 'townhouse', 'nook'],
    summary: 'A light-filled Georgian townhouse two streets from the water, with an open dining room under oak beams.',
    description: [
      'Number 14 sits on the quiet, cobbled end of Quay Street, a short walk from the harbour wall and the ferry. Behind the brick front is a house that has been opened up with real care: the ground floor runs front to back as one room, with oak beams, wide boards and full-height glazing to the garden.',
      'The kitchen is built around a deep island in ink-blue lacquer, with a larder, a boot room and a cloakroom off the hall. Upstairs, the main bedroom spans the width of the house with a dressing area and a shower room; two further bedrooms share a family bathroom with a cast-iron bath.',
      'Outside, a walled garden faces south-west and catches the evening sun. Residents’ parking is available on the street.',
    ],
    features: ['Open-plan dining under oak beams', 'South-west walled garden', 'Main bedroom with dressing area', 'Two minutes to the harbour', 'Chain free'],
    plan: 'house',
    map: { x: 64, y: 58 },
    featured: true,
  },
  {
    slug: 'the-sail-loft',
    address: 'The Sail Loft, Ropewalk',
    area: 'Harbourside',
    postcode: 'KP1 4QF',
    price: 485000,
    status: 'For sale',
    type: 'Apartment',
    beds: 2,
    baths: 2,
    receptions: 1,
    sqft: 1080,
    tenure: 'Share of freehold',
    epc: 'B',
    councilTax: 'D',
    listed: '2026-10-21',
    photos: ['hall', 'living', 'kitchen', 'bedroom'],
    summary: 'A converted sail loft with vaulted ceilings and a balcony over the marina.',
    description: [
      'The Sail Loft occupies the top floor of a listed Victorian warehouse on Ropewalk. Original iron columns and a vaulted timber ceiling frame a single long living space with a balcony over the marina.',
      'Both bedrooms have their own bathrooms, and a secure bike store and allocated parking space sit in the courtyard below.',
    ],
    features: ['Vaulted timber ceilings', 'Balcony over the marina', 'Two en-suite bedrooms', 'Allocated parking'],
    plan: 'flat',
    map: { x: 72, y: 66 },
  },
  {
    slug: '7-chapel-row',
    address: '7 Chapel Row',
    area: 'Old Town',
    postcode: 'KP2 1AB',
    price: 375000,
    status: 'For sale',
    type: 'Cottage',
    beds: 2,
    baths: 1,
    receptions: 1,
    sqft: 820,
    tenure: 'Freehold',
    epc: 'D',
    councilTax: 'C',
    listed: '2026-10-30',
    photos: ['nook', 'livingDusk', 'table', 'bedroom'],
    summary: 'A whitewashed fisherman’s cottage with a wood burner and a courtyard garden.',
    description: [
      'Tucked behind the church on one of the Old Town’s prettiest lanes, 7 Chapel Row is a two-bedroom cottage with thick walls, deep window seats and a wood burner in the sitting room.',
      'The kitchen opens to a sheltered courtyard planted with fig and rosemary. The high street, the bakery and the station are all within five minutes on foot.',
    ],
    features: ['Wood burner', 'Courtyard garden', 'Window seats', 'Five minutes to the station'],
    plan: 'cottage',
    map: { x: 40, y: 40 },
  },
  {
    slug: 'linden-house',
    address: 'Linden House, Orchard Lane',
    area: 'Parkhill',
    postcode: 'KP4 7LN',
    price: 1150000,
    status: 'For sale',
    type: 'Detached',
    beds: 5,
    baths: 3,
    receptions: 3,
    sqft: 3420,
    tenure: 'Freehold',
    epc: 'C',
    councilTax: 'G',
    listed: '2026-09-18',
    photos: ['villa', 'diningWarm', 'living', 'kitchen', 'bedroom', 'hall'],
    summary: 'An Edwardian family house on a third of an acre, backing onto the park.',
    description: [
      'Linden House stands well back from Orchard Lane behind a lawn and a pair of lime trees. Built in 1908, it keeps its proportions, fireplaces and stained glass while the back of the house has been rebuilt around a kitchen and garden room.',
      'Five bedrooms and three bathrooms are arranged over two floors, with a study and a cinema room on the ground floor. The garden runs down to a gate onto the park.',
    ],
    features: ['A third of an acre', 'Private gate onto the park', 'Garden room and kitchen', 'Study and cinema room', 'Double garage'],
    plan: 'house',
    map: { x: 22, y: 24 },
  },
  {
    slug: 'flat-4-river-house',
    address: 'Flat 4, River House',
    area: 'Riverside',
    postcode: 'KP3 9RT',
    price: 295000,
    status: 'Under offer',
    type: 'Apartment',
    beds: 1,
    baths: 1,
    receptions: 1,
    sqft: 610,
    tenure: 'Leasehold',
    epc: 'B',
    councilTax: 'B',
    listed: '2026-10-04',
    photos: ['livingDusk', 'kitchen', 'bedroom'],
    summary: 'A one-bedroom apartment with a long river view and a lift.',
    description: [
      'A calm first-floor apartment in a 2019 building on the river path, with a long view upstream from the living room and bedroom. Underfloor heating, a lift and a concierge.',
    ],
    features: ['River view', 'Underfloor heating', 'Lift and concierge', '989 years on the lease'],
    plan: 'flat',
    map: { x: 52, y: 78 },
  },
  {
    slug: '22-albion-terrace',
    address: '22 Albion Terrace',
    area: 'Westcliff',
    postcode: 'KP5 2AT',
    price: 720000,
    status: 'For sale',
    type: 'Semi-detached',
    beds: 4,
    baths: 2,
    receptions: 2,
    sqft: 2050,
    tenure: 'Freehold',
    epc: 'D',
    councilTax: 'F',
    listed: '2026-10-12',
    photos: ['facadeDusk', 'living', 'dining', 'kitchen', 'bedroom'],
    summary: 'A Victorian semi on the clifftop with a sea view from three floors.',
    description: [
      'Albion Terrace runs along the top of Westcliff with nothing between it and the sea. Number 22 is a tall Victorian semi with bay windows on three floors, a large kitchen and dining room and a garden with a studio.',
    ],
    features: ['Sea view from three floors', 'Garden studio', 'Original bay windows', 'Off-street parking'],
    plan: 'house',
    map: { x: 12, y: 62 },
  },
  {
    slug: 'the-penthouse-harbour-point',
    address: 'The Penthouse, Harbour Point',
    area: 'Harbourside',
    postcode: 'KP1 1HP',
    price: 1450000,
    status: 'For sale',
    type: 'Penthouse',
    beds: 3,
    baths: 3,
    receptions: 1,
    sqft: 2280,
    tenure: 'Leasehold',
    epc: 'B',
    councilTax: 'G',
    listed: '2026-11-06',
    photos: ['diningWarm', 'hall', 'living', 'bedroom', 'kitchen'],
    summary: 'A full-floor penthouse with a wraparound terrace over the harbour mouth.',
    description: [
      'The whole top floor of Harbour Point, with glass on three sides and a wraparound terrace looking out over the harbour mouth and the lighthouse. The living space is a single 60-foot room; three bedrooms each have their own bathroom.',
    ],
    features: ['Wraparound terrace', '60-foot living room', 'Three en-suite bedrooms', 'Two parking spaces'],
    plan: 'flat',
    map: { x: 82, y: 50 },
  },
  {
    slug: '3-mill-lane',
    address: '3 Mill Lane',
    area: 'Riverside',
    postcode: 'KP3 4ML',
    price: 525000,
    status: 'For sale',
    type: 'Townhouse',
    beds: 3,
    baths: 2,
    receptions: 1,
    sqft: 1360,
    tenure: 'Freehold',
    epc: 'B',
    councilTax: 'D',
    listed: '2026-10-25',
    photos: ['kitchen', 'townhouse', 'livingDusk', 'bedroom'],
    summary: 'A new-build townhouse by the old mill race, with a roof terrace.',
    description: [
      'One of six townhouses built in 2024 on the site of the old flour mill. Three floors, a roof terrace with a view along the river, solar panels and an air-source heat pump.',
    ],
    features: ['Roof terrace', 'Air-source heat pump', 'Solar panels', 'Remaining NHBC warranty'],
    plan: 'house',
    map: { x: 38, y: 72 },
  },
  {
    slug: 'the-old-school-house',
    address: 'The Old School House',
    area: 'Old Town',
    postcode: 'KP2 3SH',
    price: 865000,
    status: 'New',
    type: 'Detached',
    beds: 4,
    baths: 3,
    receptions: 2,
    sqft: 2600,
    tenure: 'Freehold',
    epc: 'C',
    councilTax: 'F',
    listed: '2026-11-08',
    photos: ['living', 'villa', 'nook', 'hall', 'bedroom'],
    summary: 'A converted Victorian schoolhouse with a double-height hall.',
    description: [
      'The town’s first schoolhouse, converted in 2015 into a four-bedroom house. The old schoolroom is now a double-height living hall with a gallery library above.',
    ],
    features: ['Double-height living hall', 'Gallery library', 'Walled garden', 'Grade II listed'],
    plan: 'house',
    map: { x: 32, y: 48 },
  },
  {
    slug: '11-park-crescent',
    address: '11 Park Crescent',
    area: 'Parkhill',
    postcode: 'KP4 2PC',
    price: 560000,
    status: 'For sale',
    type: 'Semi-detached',
    beds: 3,
    baths: 1,
    receptions: 2,
    sqft: 1420,
    tenure: 'Freehold',
    epc: 'D',
    councilTax: 'E',
    listed: '2026-10-15',
    photos: ['townhouse', 'living', 'table', 'bedroom'],
    summary: 'A 1930s semi on the crescent, a minute from the park gates and the primary school.',
    description: [
      'A well-kept 1930s house with its original leaded windows, a through living room and a long garden. There is room to extend into the loft and to the side, subject to the usual consents.',
    ],
    features: ['Long rear garden', 'Scope to extend', 'Minute to the park', 'Garage'],
    plan: 'house',
    map: { x: 18, y: 38 },
  },
]

export const featuredListing = LISTINGS.find((l) => l.featured) ?? LISTINGS[0]

export const PRICE_STEPS = [250000, 300000, 400000, 500000, 600000, 750000, 1000000, 1500000]

// ---------------------------------------------------------------------------
// Sold

export type Sale = {
  address: string
  area: Area
  asking: number
  achieved: number
  days: number
  date: string
  photo: PhotoKey
  note: string
}

export const SOLD: Sale[] = [
  { address: '9 Anchor Steps', area: 'Harbourside', asking: 595000, achieved: 612500, days: 11, date: '2026-10-14', photo: 'livingDusk', note: 'Four offers after the first open day' },
  { address: 'Flat 2, Custom House', area: 'Harbourside', asking: 340000, achieved: 340000, days: 23, date: '2026-09-30', photo: 'kitchen', note: 'Sold to a cash buyer from the waiting list' },
  { address: 'Rose Cottage, Well Lane', area: 'Old Town', asking: 410000, achieved: 425000, days: 9, date: '2026-09-12', photo: 'nook', note: 'Agreed before it reached the portals' },
  { address: '31 Elm Avenue', area: 'Parkhill', asking: 780000, achieved: 765000, days: 34, date: '2026-08-28', photo: 'villa', note: 'Re-priced with the seller in week three' },
  { address: '5 The Strand', area: 'Westcliff', asking: 920000, achieved: 951000, days: 16, date: '2026-07-19', photo: 'facadeDusk', note: 'Best and final, six bidders' },
  { address: '18 Weir Road', area: 'Riverside', asking: 455000, achieved: 460000, days: 19, date: '2026-07-02', photo: 'diningWarm', note: 'Chain of three held together to completion' },
]

// ---------------------------------------------------------------------------
// About

export const BIO = {
  heading: 'Twelve years selling the homes of one small harbour town.',
  paragraphs: [
    'I grew up above my parents’ chandlery on Quay Street and came back in 2014 after eight years with a London agency. I opened the office at Ropewalk Yard because I wanted to sell fewer homes, better: one agent from the first visit to the day the keys change hands.',
    'Every home I take on is photographed properly, measured properly and described the way you would describe it to a friend. I accompany every viewing myself and I will tell you honestly what I think it is worth, even when that is less than you hoped.',
  ],
  signature: 'Mara',
}

export const STATS = [
  { value: '412', label: 'Homes sold since 2014' },
  { value: '101.6%', label: 'Average of asking price achieved' },
  { value: '18 days', label: 'Median time to agree a sale' },
  { value: '4.9', label: 'Average rating from 236 reviews' },
]

export const PRINCIPLES = [
  { title: 'One agent, start to finish', body: 'You deal with me, not a call centre. I take the photographs brief, the viewings and the negotiation.' },
  { title: 'An honest valuation', body: 'A price based on what has sold on your street, not a number chosen to win the instruction.' },
  { title: 'No tie-in', body: 'Two weeks’ notice, no withdrawal fee, no sole-agency lock for months.' },
]

export type Testimonial = { quote: string; name: string; detail: string }
export const TESTIMONIALS: Testimonial[] = [
  { quote: 'Mara priced our house exactly where it sold and talked us out of a mistake on the second offer. Calm, straight, and always at the end of the phone.', name: 'Helen & Tom Ashby', detail: 'Sold in Old Town, 2026' },
  { quote: 'We were buying from abroad. Mara walked us round on video, measured the alcoves for our dresser and went back twice for the survey.', name: 'Sanne de Vries', detail: 'Bought in Harbourside, 2025' },
  { quote: 'The photographs and the floor plan were better than anything else on the market. We had nine viewings in the first weekend.', name: 'Rob Calder', detail: 'Sold in Westcliff, 2026' },
  { quote: 'She held a chain of three together through a difficult survey. I would not use anyone else.', name: 'Priya Nair', detail: 'Sold in Riverside, 2025' },
]

// ---------------------------------------------------------------------------
// Blog

export type Block = { type: 'p' | 'h2' | 'quote'; text: string } | { type: 'list'; items: string[] }
export type Post = {
  slug: string
  title: string
  excerpt: string
  category: 'Selling' | 'Buying' | 'Market' | 'Town'
  date: string
  minutes: number
  photo: PhotoKey
  body: Block[]
}

export const POSTS: Post[] = [
  {
    slug: 'preparing-your-home-for-photographs',
    title: 'Preparing your home for its photographs',
    excerpt: 'The listing photos do most of the selling. Here is the one-day plan I give every seller before the photographer arrives.',
    category: 'Selling',
    date: '2026-11-03',
    minutes: 5,
    photo: 'living',
    body: [
      { type: 'p', text: 'Nine out of ten buyers decide whether to view from the first four photographs. That makes the day the photographer comes the most important day of the sale, and it is worth a little preparation.' },
      { type: 'h2', text: 'The day before' },
      { type: 'list', items: ['Clear every kitchen and bathroom surface completely.', 'Take fridge magnets, post and chargers out of sight.', 'Replace any blown bulbs and use the same colour temperature throughout.', 'Wash the windows inside and out if you can.'] },
      { type: 'h2', text: 'On the morning' },
      { type: 'p', text: 'Open every curtain and blind fully, turn on every lamp, and make the beds with plain, pale linen. Put the car around the corner so the front of the house is clear.' },
      { type: 'quote', text: 'Light sells. A room photographed with every lamp on looks warmer and larger than the same room in daylight alone.' },
      { type: 'p', text: 'Leave the rest to us. We shoot at the time of day each room looks its best, which sometimes means coming back twice.' },
    ],
  },
  {
    slug: 'kingsport-market-autumn-2026',
    title: 'The Kingsport market this autumn',
    excerpt: 'Prices held, stock rose and the best-presented homes still went in a fortnight. What the numbers say, area by area.',
    category: 'Market',
    date: '2026-10-21',
    minutes: 6,
    photo: 'hall',
    body: [
      { type: 'p', text: 'Across the town, the average achieved price in September and October was 1.4% above the same months last year, while the number of homes for sale rose by about a fifth.' },
      { type: 'h2', text: 'Harbourside' },
      { type: 'p', text: 'Still the quickest area to sell in: our median here was eleven days. Houses with outside space outperformed apartments.' },
      { type: 'h2', text: 'Parkhill and Westcliff' },
      { type: 'p', text: 'Family houses took longer, around five weeks, with buyers more sensitive to price. Homes priced correctly from day one sold for more than those reduced later.' },
      { type: 'quote', text: 'The first fortnight is when a home has the most attention it will ever have. Pricing for it matters more than ever.' },
    ],
  },
  {
    slug: 'buying-your-first-home-in-the-old-town',
    title: 'Buying your first home in the Old Town',
    excerpt: 'Listed buildings, flying freeholds and damp surveys: a plain-English guide to the questions worth asking.',
    category: 'Buying',
    date: '2026-10-02',
    minutes: 7,
    photo: 'nook',
    body: [
      { type: 'p', text: 'The Old Town has some of the most characterful small homes on the coast, and some of the most complicated. Most of the surprises come from three places.' },
      { type: 'list', items: ['Listed status: ask what consents exist for past alterations.', 'Flying freeholds: common in the lanes and fine with the right indemnity.', 'Damp: old walls breathe; a building survey beats a basic report.'] },
      { type: 'p', text: 'None of these should put you off. They should shape your survey and your conversation with your solicitor.' },
    ],
  },
  {
    slug: 'a-walk-along-the-river-path',
    title: 'A walk along the river path',
    excerpt: 'From the mill race to the harbour in forty minutes, with the best coffee, bakery and bench on the way.',
    category: 'Town',
    date: '2026-09-15',
    minutes: 4,
    photo: 'table',
    body: [
      { type: 'p', text: 'If you are thinking of moving to Riverside, walk this path first, ideally on a Saturday morning.' },
      { type: 'p', text: 'Start at the mill race and follow the water past the allotments and the rowing club. Stop at Weir Café for a flat white, then pick up a loaf at Ferry Bakery before you reach the harbour wall.' },
    ],
  },
]

// ---------------------------------------------------------------------------
// Valuation flow copy

export const VALUATION = {
  heading: 'What is your home worth?',
  intro: 'Tell me a little about your home and I will come back within one working day with a written valuation based on what has sold nearby.',
  propertyTypes: ['Apartment', 'Terraced', 'Semi-detached', 'Detached', 'Cottage', 'Other'],
  timelines: ['As soon as possible', 'Within 3 months', '3 – 6 months', 'Just curious'],
  reasons: ['Selling', 'Letting', 'Remortgaging', 'Probate'],
}
