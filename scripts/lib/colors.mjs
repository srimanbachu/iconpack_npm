// Character colours: every icon gets colours that suit what it depicts.
//
// The two references fix the recipe: a soft mid-tone stroke (#A4A4A4 for the
// white chef hat, #82CBDF for the snowflake) and, for closed shapes, a fill
// that is the stroke tinted 54% toward white (#A4A4A4 -> #D5D5D5).
//
// Colour is decided per icon, in this order:
//   1. EXACT      - explicit picks (the two references live here)
//   2. MULTI      - hand-coloured icons with several parts (apple: red body,
//                   brown stem; tree: green crown, brown trunk ...)
//   3. WORDS      - the icon's subject (first word of its name, or the word
//                   after a generic shape: circle-check -> check)
//   4. CATEGORY   - Lucide category, by priority
//   5. stone      - neutral grey
// Variants of a base icon are one colour: a status mark colours the whole
// icon (user-round-minus red, bookmark-check green), any other mark keeps the
// base colour (file-heart is a slate file).

// Every tone has a light-mode and a dark-mode shade. Light shades are deep
// and rich (>= 4.2:1 on white); dark shades are the softer, brighter
// originals (>= 6.8:1 on black), which is where the references live (chef
// hat #A4A4A4, snowflake #82CBDF).
export const TONE_SHADES = {
  stone: { light: '#7B7B7B', dark: '#A4A4A4' }, // neutral; white/grey things (reference: chef hat)
  ice: { light: '#2186A2', dark: '#82CBDF' }, // cold, snow, ice (reference: snowflake)
  sky: { light: '#1D7DD6', dark: '#529BDE' }, // weather, air, water, messages
  blue: { light: '#3377EB', dark: '#6595E7' }, // tech, transport, info, people
  indigo: { light: '#666EE8', dark: '#8B90E7' }, // night, time, code, maths
  violet: { light: '#9260DC', dark: '#AA87DE' }, // magic, games, science
  pink: { light: '#E92570', dark: '#E76798' }, // sweets, music, love
  peach: { light: '#D84A20', dark: '#DE7A5C' }, // skin: hands, ears, brains
  red: { light: '#E83336', dark: '#E76F71' }, // alarms, apples, danger, removal
  orange: { light: '#C55D08', dark: '#E57316' }, // fire, carrots, food, sport
  amber: { light: '#A0740A', dark: '#BF8D17' }, // sun, stars, gold, light, faces
  brown: { light: '#A37039', dark: '#BD8D5A' }, // coffee, wood, bread, animals
  green: { light: '#3C8A4C', dark: '#4FA561' }, // leaves, plants, money, success
  teal: { light: '#308879', dark: '#42A493' }, // maps, travel, health, security
  slate: { light: '#667D9F', dark: '#8898B0' }, // files, tools, devices, buildings
};

/** Light shades: what the icon files and the default palette carry. */
export const TONES = Object.fromEntries(Object.entries(TONE_SHADES).map(([k, v]) => [k, v.light]));

const DARK_BY_LIGHT = new Map(Object.values(TONE_SHADES).map((v) => [v.light, v.dark]));

/**
 * The dark-mode shade of a light colour: the tone's dark shade, or, for a
 * custom colour, the colour lifted 30% toward white.
 */
export function darkOf(hex) {
  const key = hex.toUpperCase();
  return DARK_BY_LIGHT.get(key) ?? tint(key, 0.3);
}

/** How far each fill is tinted toward white (ice is light, so its fill is paler). */
const TINT = { [TONES.ice]: 0.78, [TONE_SHADES.ice.dark]: 0.78 };

/** The fill colour that goes with a stroke colour. */
export const fillFor = (hex) => tint(hex, TINT[hex] ?? 0.54);

/** Fill = stroke tinted toward white (the chef-hat reference: A4 -> D5). */
export function tint(hex, amount = 0.54) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift) => {
    const v = (n >> shift) & 255;
    return Math.round(v + (255 - v) * amount);
  };
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Explicit picks, from a review of every icon name. Win over everything. */
const PICKS = {
  stone: [
    'chef-hat', 'egg', 'egg-off', 'ghost', 'skull', 'bone', 'milk', 'milk-off', 'contrast', 'golf-ball', 'panda',
    'cigarette', 'cigarette-off', 'steering-wheel', 'tombstone', 'badge', 'import', 'list-tree', 'form', 'toggle-left',
    'toggle-right', 'hat-glasses', 'square-asterisk', 'text-pen', 'x-line-top', 'stone', 'mouse-pointer',
    'mouse-pointer-2', 'mouse-pointer-2-off', 'mouse-pointer-ban', 'mouse-pointer-click', 'square-mouse-pointer',
    'square-dashed-mouse-pointer', 'pointer', 'pointer-off', 'command', 'option',
  ],
  ice: ['snowflake', 'refrigerator', 'thermometer-snowflake', 'ice-skate'],
  sky: [
    'droplet-off', 'bubbles', 'dam', 'faucet', 'soap-dispenser-droplet', 'towel-rack', 'toothbrush',
    'toothbrush-sparkles', 'tube-lotion', 'martini', 'shower-head', 'fishing-hook', 'mailbox',
  ],
  blue: [
    'nfc', 'solar-panel', 'vote', 'square-bookmark', 'persons-holding-hands', 'mars', 'mars-stroke', 'cast', 'languages',
  ],
  indigo: ['lambda', 'omega', 'phi', 'hash', 'minus-square'],
  violet: [
    'rectangle-goggles', 'paint-bucket', 'paint-gun', 'paint-roller', 'wallpaper', 'ungroup', 'send-to-back',
    'switch-camera', 'camera-off', 'camcorder', 'camcorder-off', 'list-video', 'videotape', 'cinema',
    'picture-in-picture', 'picture-in-picture-2', 'test-tube-diagonal', 'non-binary', 'transgender', 'origami',
    'diagram-flow-horizontal',
  ],
  pink: [
    'eraser', 'piggy-bank', 'cupcake', 'dessert', 'popsicle', 'list-music', 'keyboard-music',
    'volume-2', 'worm', 'spool', 'heart-handshake', 'venus',
  ],
  peach: [
    'brain', 'brain-cog', 'brain-off', 'ear', 'ear-off', 'hand', 'hand-fist', 'hand-grab', 'hand-metal',
    'hand-helping', 'hands-folded', 'handshake', 'biceps-flexed', 'footprints', 'shell', 'brain-circuit',
  ],
  red: [
    'wine', 'wine-off', 'bottle-wine', 'balloon', 'can', 'can-soda', 'target', 'flag', 'flag-off',
    'flag-triangle-left', 'flag-triangle-right', 'lighthouse', 'thumbs-down', 'trending-down', 'battery-low',
    'laser', 'thermometer', 'thermometer-sun', 'alarm-clock-off', 'pocket-knife', 'minus', 'hand-heart', 'toy-brick',
  ],
  orange: [
    'baseball', 'beach-ball', 'bowling', 'boxing-glove', 'rugby-ball', 'shuttlecock', 'tennis-ball', 'goal',
    'table-tennis', 'heater', 'brick-wall-fire', 'parasol',
  ],
  amber: [
    'flashlight', 'flashlight-off', 'hard-hat', 'medal', 'spotlight', 'sticky-notes', 'radiation', 'biohazard',
    'lamp-floor', 'notebook-pen', 'scale', 'concierge-bell', 'certificate', 'pyramid', 'forklift', 'wheat',
    'wheat-off', 'rotate-ccw-key', 'hourglass', 'podium', 'pencil', 'pencil-line', 'pencil-off', 'pencil-sparkles',
  ],
  brown: [
    'birdhouse', 'mound-shovel', 'utility-pole', 'lectern', 'paper-bag', 'broom', 'broom-sparkles', 'gavel',
    'hiking-stick', 'signpost', 'signpost-big', 'fishing-rod', 'houses', 'brick-wall', 'bow-arrow',
  ],
  green: [
    'germ', 'germ-off', 'hand-coins', 'list-checks', 'tractor', 'turtle', 'wallet-cards', 'receipt-text', 'bug-play', 'apple-core',
  ],
  teal: [
    'diagram-sankey', 'graph-path', 'graph-hub', 'graph-star', 'chart-bell-curve', 'chart-gantt',
    'chart-no-axes-gantt', 'square-chart-gantt', 'trending-up-down', 'diagram-flow-vertical', 'shield-lock',
    'shield-house', 'pin-off', 'tickets', 'tickets-plane', 'shield-half',
  ],
  slate: [
    'engine', 'hand-truck', 'road', 'airplay', 'display-port', 'hdmi-port', 'midi-port', 'card-sim', 'antenna',
    'satellite', 'presentation', 'screen-share', 'screen-share-off', 'computer', 'pc-case', 'gpu', 'circuit-board',
    'robot-arm', 'robot-vacuum', 'microwave', 'utensils', 'utensils-crossed', 'university', 'weight',
    'weight-tilde', 'shredder', 'mosque', 'balcony', 'tool-case', 'cooking-pot', 'hand-platter', 'dome',
  ],
};
const EXACT = {};
for (const [tone, names] of Object.entries(PICKS)) for (const n of names) EXACT[n] = tone;

/**
 * Families that share a colour so related icons look alike. Matched against
 * the whole name; the first match wins.
 */
const FAMILIES = [
  // Media playback: pink, like the rest of audio/video.
  [/^((circle|square|octagon|rectangle-horizontal|circle-fading)-)?(play|pause|stop)(-off)?$|^(rewind|fast-forward|skip-(back|forward)|step-(back|forward)|eject|repeat|repeat-1|repeat-2|repeat-off|shuffle)$/, 'pink'],
  // Directions: arrows, chevrons, carets, moves, rotations - neutral.
  [/^((circle|square)-)?(arrow|arrows|chevron|chevrons|carets|corner|move|stairs-arrow)(-|$)|^(rotate|refresh|iteration|undo|redo)(-|$)|^(log-in|log-out|external-link|fullscreen|maximize|maximize-2|minimize|minimize-2|expand|shrink|a-arrow-down|a-arrow-up)$/, 'stone'],
  // Text and typography - neutral.
  [/^((circle|square)-)?(letter|letters|case|text|heading|type|pilcrow|list|line|separator)(-|$)|^(a-large-small|baseline|italic|bold|underline|strikethrough|subscript|superscript|quote|ligature|whole-word|remove-formatting|ampersand|ampersands|asterisk|asterism|slash|ellipsis|ellipsis-vertical|space|letter-spacing|signature|section|square-text|square-menu|square-list|square-pilcrow|square-dashed-text|regex)$/, 'stone'],
  // Layout and alignment - violet, with the design tools.
  [/^(align|panel|panels|layout|columns|rows|grid|gap|margin|square-padding|between|stretch|dock|app-window|layer|layers|tally|square-dashed|square-stack|squares)(-|$)|^(proportions|ratio|frame|group|bring-to-front|blend|scaling|focus|crop|square-dimensions|square-round-corner|square-bottom-dashed-scissors|vector-polygon|vector-square|spline|spline-pointer)$/, 'violet'],
  // Plain shapes - violet.
  [/^(circle|square|triangle|octagon|pentagon|hexagon|squircle|ellipse|diamond|rectangle-horizontal|rectangle-vertical|rectangle-circle|rectangle-ellipsis|cone|cuboid|cylinder|torus|astroid|shapes|circle-dashed|circle-dot|circle-dot-dashed|circle-small|circle-pile|circle-off|square-off|square-dot|square-square|squircle-dashed|triangle-dashed|triangle-right|square-dashed|torus)$/, 'violet'],
  // Charts and diagrams - teal.
  [/^(chart|square-chart|diagram)(-|$)/, 'teal'],
  // Data tables - slate (a "table" here is a spreadsheet, not furniture).
  [/^table(-(2|cells-merge|cells-split|columns-split|of-contents|properties|rows-split))?$/, 'slate'],
  // Zodiac signs.
  [/^zodiac-/, 'violet'],
];

/** name -> { main tone, element index -> tone } for icons with several parts. */
const MULTI = {
  apple: { main: 'red', parts: { 0: 'brown' } },
  cherry: { main: 'red', parts: { 2: 'green', 3: 'green' } },
  carrot: { main: 'orange', parts: { 1: 'green' } },
  'tree-pine': { main: 'green', parts: { 1: 'brown' } },
  'tree-deciduous': { main: 'green', parts: { 1: 'brown' } },
  trees: { main: 'green', parts: { 1: 'brown', 2: 'brown' } },
  'tree-palm': { main: 'green', parts: { 3: 'brown' } },
  shrub: { main: 'green', parts: { 0: 'brown', 1: 'brown' } },
  sprout: { main: 'green', parts: { 2: 'brown' } },
  flower: { main: 'pink', parts: { 0: 'amber' } },
  'flower-2': { main: 'pink', parts: { 1: 'amber', 2: 'green', 3: 'green', 4: 'green' } },
  rose: { main: 'red', parts: { 2: 'green', 3: 'green' } },
  grape: { main: 'violet', parts: { 0: 'green' } },
  'cloud-sun': { main: 'sky', parts: { 0: 'amber', 1: 'amber', 2: 'amber', 3: 'amber', 4: 'amber' } },
  'cloud-rain': { main: 'sky', parts: { 1: 'blue', 2: 'blue', 3: 'blue' } },
  'cloud-lightning': { main: 'sky', parts: { 1: 'amber' } },
  'cloud-snow': { main: 'sky', parts: { 1: 'ice', 2: 'ice', 3: 'ice', 4: 'ice', 5: 'ice', 6: 'ice' } },
  'cloud-moon': { main: 'sky', parts: { 1: 'indigo' } },
  'moon-star': { main: 'indigo', parts: { 0: 'amber', 1: 'amber' } },
  eclipse: { main: 'amber', parts: { 1: 'indigo' } }, // the sun, with the moon's edge
  'sun-moon': { main: 'amber', parts: { 1: 'indigo' } },
  'sun-snow': { main: 'amber', parts: { 3: 'ice', 4: 'ice', 5: 'ice', 6: 'ice', 8: 'ice' } },
  rainbow: { main: 'red', parts: { 1: 'amber', 2: 'sky' } },
  lightbulb: { main: 'amber', parts: { 1: 'slate', 2: 'slate' } },
  coffee: { main: 'brown', parts: { 0: 'stone', 1: 'stone', 3: 'stone' } },
  'cup-soda': { main: 'red', parts: { 3: 'stone' } },
  'egg-fried': { main: 'stone', parts: { 0: 'amber' } },
  palette: { main: 'brown', parts: { 1: 'red', 2: 'amber', 3: 'blue', 4: 'green' } },
  'battery-charging': { main: 'green', parts: { 0: 'amber' } },
  cake: { main: 'pink', parts: { 3: 'sky', 4: 'sky', 5: 'sky', 6: 'orange', 7: 'orange', 8: 'orange' } },
  'ice-cream-cone': { main: 'pink', parts: { 0: 'brown' } },
  lollipop: { main: 'pink', parts: { 1: 'stone' } },
  beer: { main: 'amber', parts: { 3: 'stone' } },
  popcorn: { main: 'red', parts: { 0: 'amber' } },
  umbrella: { main: 'sky', parts: { 0: 'slate', 1: 'slate' } },
  'mountain-snow': { main: 'slate', parts: { 1: 'ice' } },
  bomb: { main: 'slate', parts: { 1: 'orange', 2: 'orange' } },
  rocket: { main: 'blue', parts: { 0: 'red', 1: 'orange', 3: 'red' } },
};

/** Subject words -> tone. Matched against the first word (or first two). */
const WORDS = {
  red: [
    'alarm', 'siren', 'apple', 'cherry', 'heart', 'rose', 'ambulance', 'hospital', 'pill', 'pill-bottle', 'syringe',
    'bandage', 'cross', 'fire-extinguisher', 'magnet', 'ban', 'octagon-x', 'lipstick', 'tomato', 'chili', 'ladybug',
    'heart-pulse', 'stethoscope', 'blood', 'droplet-off', 'youtube', 'stop', 'circle-stop', 'x', 'delete',
  ],
  pink: [
    'candy', 'lollipop', 'cake', 'cake-slice', 'ice-cream', 'ice-cream-bowl', 'donut', 'gift', 'music', 'piano',
    'guitar', 'headphones', 'headset', 'mic', 'radio', 'disc', 'disc-3', 'ribbon', 'baby', 'venus', 'heart-handshake',
    'party-popper', 'drama', 'speaker', 'volume', 'audio', 'podcast', 'instagram', 'dribbble', 'shopping', 'shopping-bag',
    'shopping-basket', 'shopping-cart', 'store', 'shirt', 'tag', 'tags', 'kiss', 'flower',
  ],
  orange: [
    'flame', 'fire', 'carrot', 'pumpkin', 'citrus', 'pizza', 'traffic-cone', 'volleyball', 'basketball', 'drumstick',
    'ham', 'beef', 'popcorn', 'hamburger', 'sandwich', 'soup', 'fox', 'campfire', 'shrimp', 'dumbbell', 'medal',
    'football', 'bike', 'bicycle', 'flashlight', 'hand-platter', 'utensils', 'utensils-crossed', 'cooking-pot',
    'microwave', 'sunset', 'construction', 'hard-hat', 'volume-2', 'rss', 'fuel', 'flame-kindling',
  ],
  amber: [
    'sun', 'sunrise', 'star', 'stars', 'sparkle', 'sparkles', 'zap', 'lightbulb', 'lamp', 'lamp-desk', 'crown',
    'award', 'coins', 'bell', 'banana', 'lemon', 'cheese', 'honey', 'bee', 'key', 'key-round', 'key-square', 'wheat',
    'croissant', 'beer', 'egg-fried', 'lock', 'lock-keyhole', 'lock-open', 'unlock', 'folder', 'folders', 'trophy',
    'sun-medium', 'sun-dim', 'lightning', 'flashlight', 'candlestick', 'wand', 'sticky-note', 'notebook',
    'highlighter', 'badge-alert', 'triangle-alert', 'alert', 'exclamation', 'triangle-exclamation-point', 'warning',
    'smile', 'laugh', 'frown', 'meh', 'annoyed', 'angry', 'grin', 'face', 'bell-ring', 'megaphone', 'vibrate',
  ],
  brown: [
    'coffee', 'cup', 'mug', 'croissant', 'cookie', 'bread', 'sandwich', 'nut', 'bean', 'chocolate', 'dog', 'cat',
    'rabbit', 'squirrel', 'bird', 'turtle', 'horse', 'armchair', 'sofa', 'bed', 'bed-double', 'bed-single', 'door',
    'door-open', 'door-closed', 'fence', 'axe', 'hammer', 'log', 'saddle', 'package', 'package-open', 'box', 'boxes',
    'archive', 'briefcase', 'backpack', 'luggage', 'barrel', 'boot', 'footprints', 'paw', 'paw-print', 'rat', 'snail',
    'egg', 'potato', 'pretzel', 'amphora', 'beef', 'tractor', 'wheat', 'panda', 'bear', 'owl', 'cow', 'pig',
    'chair', 'table', 'lamp-floor', 'shovel', 'pickaxe', 'drum', 'banjo', 'violin', 'carton', 'cardboard', 'scroll',
    'book', 'books', 'library', 'book-open', 'notebook-pen', 'ham', 'croissant', 'house', 'home', 'hut', 'cabin',
    'warehouse', 'container', 'forklift', 'pallet', 'handbag', 'wallet-cards', 'cigarette', 'pipe',
  ],
  green: [
    'leaf', 'leaves', 'leafy-green', 'tree', 'trees', 'sprout', 'plant', 'clover', 'cactus', 'shrub', 'vegan',
    'salad', 'herb', 'hop', 'cannabis', 'avocado', 'pear', 'broccoli', 'lime', 'recycle', 'battery', 'check',
    'check-check', 'dollar', 'dollar-sign', 'banknote', 'wallet', 'piggy-bank', 'receipt', 'trending-up', 'sprout',
    'tent', 'frog', 'bug', 'turtle', 'cash', 'circle-dollar-sign', 'badge-dollar-sign', 'euro', 'pound-sterling',
    'indian-rupee', 'japanese-yen', 'russian-ruble', 'swiss-franc', 'turkish-lira', 'bitcoin', 'phone', 'phone-call',
    'phone-incoming', 'phone-outgoing', 'whatsapp', 'garden', 'flower-pot', 'trash-leaf', 'tree-pine', 'land-plot',
    'leaf-maple', 'bean', 'pea', 'grass', 'seedling', 'wheat-off', 'apple-core', 'kiwi', 'circle-check',
    'square-check', 'badge-check', 'list-checks', 'thumbs-up', 'plus', 'circle-plus', 'square-plus', 'play', 'go',
  ],
  teal: [
    'map', 'map-pin', 'map-pinned', 'compass', 'route', 'signpost', 'navigation', 'navigation-2', 'locate', 'milestone',
    'shield', 'shield-check', 'activity', 'heart-pulse', 'mountain', 'tent-tree', 'earth', 'globe-2', 'pin', 'waypoints',
    'luggage', 'ticket', 'hotel', 'palmtree', 'island', 'binoculars', 'flag', 'trail', 'hiking', 'backpack', 'caravan',
    'fingerprint', 'scan-face', 'brain-circuit', 'leaf-off', 'cross-hair', 'crosshair', 'test-tube-diagonal',
  ],
  sky: [
    'cloud', 'clouds', 'wind', 'rain', 'droplet', 'droplets', 'umbrella', 'waves', 'water', 'glass-water', 'mail',
    'mails', 'message', 'message-circle', 'message-square', 'messages-square', 'send', 'plane', 'sailboat', 'fish',
    'cloudy', 'haze', 'tornado', 'cloud-drizzle', 'cloud-fog', 'cloud-hail', 'cloud-rain-wind', 'shower-head', 'bath',
    'toilet', 'waves-ladder', 'anchor', 'ship', 'ship-wheel', 'kite', 'feather', 'inbox', 'at-sign', 'reply',
    'reply-all', 'forward', 'twitter', 'facebook', 'linkedin', 'telegram', 'bird', 'paper-plane', 'balloon', 'air-vent',
    'fan', 'thermometer', 'whale', 'dolphin', 'snowflake', 'parachute', 'wifi', 'cast', 'satellite',
  ],
  ice: ['snowflake', 'snow', 'ice', 'refrigerator', 'thermometer-snowflake', 'cloud-snow', 'snowman', 'glacier', 'igloo'],
  blue: [
    'car', 'car-front', 'car-taxi-front', 'truck', 'bus', 'bus-front', 'train', 'train-front', 'tram', 'tram-front', 'plane',
    'bluetooth', 'cpu', 'chip', 'info', 'circle-info', 'user', 'users', 'user-round', 'users-round', 'contact', 'person',
    'accessibility', 'wheelchair', 'id-card', 'badge-info', 'circle-help', 'help', 'question', 'circle-question-mark',
    'badge-question-mark', 'shirt', 'droplet', 'ship', 'sailboat', 'cable', 'usb', 'router', 'ethernet', 'network',
    'globe', 'link', 'link-2', 'download', 'upload', 'share', 'share-2', 'save', 'hard-drive', 'database', 'server',
    'cloud-download', 'cloud-upload', 'scan', 'qr-code', 'barcode', 'person-standing', 'baby', 'hand', 'thumbs-down',
    'motorbike', 'scooter', 'caravan', 'fuel', 'parking', 'circle-parking', 'square-parking', 'helicopter', 'drone',
  ],
  indigo: [
    'moon', 'moon-star', 'clock', 'timer', 'hourglass', 'calendar', 'calendars', 'watch', 'alarm-clock-off', 'history',
    'code', 'code-xml', 'terminal', 'git', 'git-branch', 'git-commit', 'git-merge', 'git-pull-request', 'git-fork',
    'github', 'gitlab', 'sigma', 'pi', 'infinity', 'calculator', 'binary', 'braces', 'brackets', 'variable',
    'function', 'square-function', 'regex', 'bot', 'brain', 'cpu', 'satellite-dish', 'telescope', 'orbit', 'bed',
    'sleep', 'night', 'stopwatch', 'graduation-cap', 'school', 'book-marked', 'percent', 'divide', 'equal', 'radical',
    'diff', 'file-code', 'webhook', 'blocks', 'puzzle', 'component', 'workflow', 'bug-play',
  ],
  violet: [
    'wand', 'wand-sparkles', 'gem', 'diamond', 'palette', 'paintbrush', 'paintbrush-vertical', 'brush', 'pen-tool',
    'gamepad', 'gamepad-2', 'joystick', 'dice-1', 'dice-2', 'dice-3', 'dice-4', 'dice-5', 'dice-6', 'dices', 'puzzle',
    'ghost', 'atom', 'flask', 'flask-conical', 'flask-round', 'test-tube', 'test-tubes', 'dna', 'microscope', 'magic',
    'crystal', 'grape', 'wine', 'eggplant', 'swords', 'sword', 'shield-half', 'castle', 'crown', 'theater', 'clapperboard',
    'film', 'video', 'camera', 'aperture', 'image', 'images', 'gallery', 'figma', 'framer', 'pen', 'pencil', 'brush-cleaning',
    'spray-can', 'shapes', 'drama', 'party', 'spade', 'club', 'playing-cards', 'chess', 'trophy-2', 'sparkle-ai', 'bot-message-square',
  ],
  slate: [
    'file', 'files', 'clipboard', 'wrench', 'settings', 'settings-2', 'cog', 'server', 'printer', 'scissors', 'ruler',
    'laptop', 'laptop-minimal', 'monitor', 'tablet', 'tablet-smartphone', 'smartphone', 'keyboard', 'mouse', 'building',
    'building-2', 'factory', 'landmark', 'trash', 'trash-2', 'nut', 'bolt', 'drill', 'screwdriver', 'hammer', 'toolbox', 'anvil',
    'paperclip', 'pin-off', 'tv', 'tv-minimal', 'projector', 'webcam', 'cctv', 'camera-off', 'calculator', 'fax',
    'hard-drive', 'memory-stick', 'battery-low', 'plug', 'plug-2', 'power', 'unplug', 'cable', 'film', 'newspaper',
    'sheet', 'table-2', 'notepad-text', 'clipboard-list', 'receipt-text', 'mailbox', 'church', 'hotel', 'school-2',
    'warehouse', 'blinds', 'heater', 'washing-machine', 'refrigerator', 'oven', 'lamp-ceiling', 'vault', 'safe',
  ],
};

const WORD_TONE = new Map();
for (const [tone, words] of Object.entries(WORDS)) for (const w of words) if (!WORD_TONE.has(w)) WORD_TONE.set(w, tone);

/** Generic containers: the colour comes from what is inside (circle-check -> check). */
const SHAPES = new Set(['circle', 'square', 'badge', 'octagon', 'triangle', 'hexagon', 'diamond', 'squircle', 'pentagon', 'shield']);

/** Lucide categories, most characterful first. */
const CATEGORY_TONES = [
  ['food-beverage', 'orange'],
  ['nature', 'green'],
  ['animals', 'brown'],
  ['weather', 'sky'],
  ['medical', 'red'],
  ['sustainability', 'green'],
  ['finance', 'green'],
  ['notifications', 'amber'],
  ['security', 'teal'],
  ['mail', 'sky'],
  ['communication', 'sky'],
  ['social', 'pink'],
  ['multimedia', 'pink'],
  ['gaming', 'violet'],
  ['emoji', 'amber'],
  ['science', 'violet'],
  ['ai', 'violet'],
  ['education', 'indigo'],
  ['sports', 'orange'],
  ['transportation', 'blue'],
  ['travel', 'teal'],
  ['logistics', 'brown'],
  ['buildings', 'slate'],
  ['home', 'brown'],
  ['people', 'blue'],
  ['account', 'blue'],
  ['accessibility', 'blue'],
  ['time', 'indigo'],
  ['math', 'indigo'],
  ['development', 'indigo'],
  ['connectivity', 'blue'],
  ['devices', 'slate'],
  ['photography', 'violet'],
  ['files', 'slate'],
  ['tools', 'slate'],
  ['design', 'violet'],
  ['charts', 'teal'],
  ['navigation', 'teal'],
  ['shopping', 'pink'],
];

/**
 * Status marks added to a base icon colour the whole icon
 * (user-round-minus is red, bookmark-check green). Other marks (heart,
 * clock, lock ...) leave the icon in its base colour.
 */
const STATUS_TONES = {
  check: 'green',
  'check-check': 'green',
  'check-2': 'green',
  plus: 'green',
  x: 'red',
  minus: 'red',
  alert: 'amber',
  'exclamation-point': 'amber',
  'question-mark': 'blue',
};

/** A status mark at the end of the name (never on letters: letter-x is an x). */
function statusTone(name) {
  if (/(^|-)letter-/.test(name)) return undefined;
  const words = name.split('-');
  for (let n = 2; n >= 1; n--) {
    const tail = words.slice(-n).join('-');
    if (words.length > n && STATUS_TONES[tail]) return STATUS_TONES[tail];
  }
  return undefined;
}

function wordTone(name) {
  if (WORD_TONE.has(name)) return WORD_TONE.get(name);
  const words = name.split('-');
  if (SHAPES.has(words[0]) && words.length > 1) {
    const t = WORD_TONE.get(words.slice(1).join('-')) ?? WORD_TONE.get(words[1]);
    if (t) return t;
  }
  return WORD_TONE.get(words.slice(0, 2).join('-')) ?? WORD_TONE.get(words[0]);
}

/**
 * Tone for an icon as a whole:
 * explicit pick > multi-part main > status mark > family > subject word >
 * the icon it extends > category > stone.
 */
export function mainTone(name, categories = [], base) {
  if (EXACT[name]) return EXACT[name];
  if (MULTI[name]) return MULTI[name].main;
  const status = statusTone(name);
  if (status) return status;
  for (const [re, tone] of FAMILIES) if (re.test(name)) return tone;
  const word = wordTone(name);
  if (word) return word;
  if (base && base !== name) {
    const t = EXACT[base] ?? MULTI[base]?.main ?? FAMILIES.find(([re]) => re.test(base))?.[1] ?? wordTone(base);
    if (t) return t;
  }
  for (const [cat, tone] of CATEGORY_TONES) if (categories.includes(cat)) return tone;
  return 'stone';
}

/**
 * One colour per icon, except the hand-coloured MULTI icons.
 * @returns {{ tones: string[], main: string }} tone name per element
 */
export function elementTones(name, elements, { categories, base }) {
  const multi = MULTI[name];
  if (multi) return { tones: elements.map((_, i) => multi.parts[i] ?? multi.main), main: multi.main };
  const main = mainTone(name, categories, base);
  return { tones: elements.map(() => main), main };
}
