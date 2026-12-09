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
// Then, for icons that extend a base icon with a badge (alarm-clock-check,
// file-heart ...), the badge strokes get a status colour of their own.

import svgpath from 'svgpath';

export const TONES = {
  stone: '#A4A4A4', // neutral; white/grey things (reference: chef hat)
  ice: '#82CBDF', // cold, snow, ice (reference: snowflake)
  sky: '#7DB4E6', // weather, air, messages
  blue: '#6E9BE8', // tech, transport, info
  indigo: '#8F94E8', // night, time, code, maths
  violet: '#B08FE0', // magic, design, games, science
  pink: '#EE93B6', // sweets, music, love, social
  red: '#E8787A', // alarms, apples, danger, medical
  orange: '#F0A262', // fire, carrots, food, sport
  amber: '#E9B949', // sun, stars, gold, light
  brown: '#C49A6C', // coffee, wood, bread, animals (light brown)
  green: '#7CC08A', // leaves, plants, money, success
  teal: '#5FBFAE', // maps, travel, health, security
  slate: '#94A3B8', // files, tools, devices, buildings
};

/** Fill = stroke tinted toward white (the chef-hat reference: A4 -> D5). */
export function tint(hex, amount = 0.54) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift) => {
    const v = (n >> shift) & 255;
    return Math.round(v + (255 - v) * amount);
  };
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('').toUpperCase();
}

const EXACT = {
  'chef-hat': 'stone', // a white toque
  snowflake: 'ice',
  'egg': 'stone',
  'cloud': 'sky',
  'ghost': 'stone',
  'skull': 'stone',
  'bone': 'stone',
  'milk': 'stone',
  'salad': 'green',
  'chef': 'stone',
};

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

/** Badge words appended to a base icon -> colour of the badge strokes. */
const BADGE_TONES = {
  check: 'green',
  'check-check': 'green',
  x: 'red',
  plus: 'green',
  minus: 'red',
  heart: 'red',
  alert: 'amber',
  'exclamation-point': 'amber',
  'question-mark': 'blue',
  star: 'amber',
  lock: 'amber',
  'lock-open': 'amber',
  clock: 'indigo',
  search: 'blue',
  pen: 'violet',
  pencil: 'violet',
  cog: 'slate',
  settings: 'slate',
  user: 'blue',
  up: 'teal',
  down: 'teal',
  'arrow-up': 'teal',
  'arrow-down': 'teal',
  'arrow-right': 'teal',
  'arrow-left': 'teal',
  dot: 'red',
  sync: 'teal',
  'refresh-cw': 'teal',
  share: 'blue',
  key: 'amber',
  shield: 'teal',
  link: 'blue',
  zap: 'amber',
};

/** Tone for an icon as a whole (before per-part colouring). */
export function mainTone(name, categories) {
  if (EXACT[name]) return EXACT[name];
  if (MULTI[name]) return MULTI[name].main;
  if (WORD_TONE.has(name)) return WORD_TONE.get(name);
  const words = name.split('-');
  if (SHAPES.has(words[0]) && words.length > 1) {
    const inner = words.slice(1).join('-');
    const t = WORD_TONE.get(inner) ?? WORD_TONE.get(words[1]);
    if (t) return t;
  }
  const firstTwo = words.slice(0, 2).join('-');
  const t = WORD_TONE.get(firstTwo) ?? WORD_TONE.get(words[0]);
  if (t) return t;
  for (const [cat, tone] of CATEGORY_TONES) if (categories.includes(cat)) return tone;
  return 'stone';
}

// ---- geometry helpers for badge detection --------------------------------

export function bbox([tag, a]) {
  const n = (k) => Number(a[k] ?? 0);
  switch (tag) {
    case 'circle':
      return [n('cx') - n('r'), n('cy') - n('r'), n('cx') + n('r'), n('cy') + n('r')];
    case 'ellipse':
      return [n('cx') - n('rx'), n('cy') - n('ry'), n('cx') + n('rx'), n('cy') + n('ry')];
    case 'rect':
      return [n('x'), n('y'), n('x') + n('width'), n('y') + n('height')];
    case 'line':
      return [Math.min(n('x1'), n('x2')), Math.min(n('y1'), n('y2')), Math.max(n('x1'), n('x2')), Math.max(n('y1'), n('y2'))];
    case 'polyline':
    case 'polygon': {
      const p = a.points.trim().split(/[\s,]+/).map(Number);
      const xs = p.filter((_, i) => i % 2 === 0);
      const ys = p.filter((_, i) => i % 2 === 1);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }
    case 'path': {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const add = (x, y) => {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      };
      svgpath(a.d).abs().unshort().iterate((seg, _i, x, y) => {
        const c = seg[0];
        if (c === 'Z') return;
        if (c === 'H') return add(seg[1], y);
        if (c === 'V') return add(x, seg[1]);
        if (c === 'A') {
          // Arcs can bulge past their end points: over-estimate by the radius
          // around the chord midpoint (errs towards "large", i.e. not a badge).
          const r = Math.max(seg[1], seg[2]);
          const mx = (x + seg[6]) / 2, my = (y + seg[7]) / 2;
          add(seg[6], seg[7]);
          add(mx - r, my - r);
          return add(mx + r, my + r);
        }
        for (let i = 1; i + 1 < seg.length; i += 2) add(seg[i], seg[i + 1]);
      });
      return [minX, minY, maxX, maxY];
    }
    default:
      return [0, 0, 24, 24];
  }
}

const key = ([tag, a]) => tag + JSON.stringify(Object.entries(a).sort());

/**
 * Work out per-element tones for a Lucide icon.
 * @param {string} name
 * @param {[string, Record<string,string>][]} elements  Lucide node
 * @param {{ categories: string[], base?: string, baseElements?: any[] }} info
 * @returns {{ tones: string[], main: string, badge?: string }} tone name per element
 */
export function elementTones(name, elements, { categories, base, baseElements }) {
  const main = mainTone(name, categories);
  const tones = elements.map(() => main);

  const multi = MULTI[name];
  if (multi) {
    for (const [i, tone] of Object.entries(multi.parts)) if (tones[i] !== undefined) tones[i] = tone;
    return { tones, main };
  }

  // Badge: compare with the base icon this one extends.
  if (base && baseElements && name.startsWith(base + '-')) {
    const rest = name.slice(base.length + 1);
    const badgeTone = BADGE_TONES[rest] ?? BADGE_TONES[rest.split('-')[0]];
    if (badgeTone && badgeTone !== main) {
      const baseKeys = new Set(baseElements.map(key));
      const added = elements.map((el, i) => (baseKeys.has(key(el)) ? -1 : i)).filter((i) => i >= 0);
      // Badges are small marks; reshaped base outlines are large.
      const small = added.filter((i) => {
        const [x0, y0, x1, y1] = bbox(elements[i]);
        return x1 - x0 <= 10 && y1 - y0 <= 10;
      });
      if (small.length && small.length < elements.length) {
        for (const i of small) tones[i] = badgeTone;
        // The base keeps its own character colour.
        const baseTone = mainTone(base, categories);
        for (let i = 0; i < tones.length; i++) if (!small.includes(i)) tones[i] = baseTone;
        return { tones, main: baseTone, badge: badgeTone };
      }
    }
  }
  return { tones, main };
}
