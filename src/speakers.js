// Whoever speaks is shown by a face and not by a name (owner, 2026-12-25: "instead of the name it only shows the icon of the person talking and
// moving, just like with mara"). faceOf(key) gives anybody a face of their own, the same one every time: the people of the piers (greetings.js), the
// named ones below, and for a passing ship or anybody else one dealt from their name. Two pictures each, mouth shut and mouth open; the
// speech box (objectives.js Mate) and the cards ashore (faceHtml) move them while the words come. The six of the seven seats have none (RULES 8a).
import { drawFace } from './faces.js';
import { SPEAKERS } from './greetings.js';
import { PEOPLE } from './seats.js';
import { mulberry32 } from './util.js';

const SKIN = ['#f2cfa8', '#e8b88a', '#c98e64', '#8a5a3a', '#6a4028'], HAIR = ['#2a1608', '#5a3a1c', '#8a5a2c', '#8a8a8a', '#e8e0d0', '#7a2418'];
const CLOTH = ['#2f6a8a', '#7a2418', '#4e6a26', '#c9a85c', '#5a5a62', '#2a4e72', '#8a5428', '#e8dcc0'], HAT = ['#c8402a', '#3a4a5a', '#2a4e72', '#4e6a26', '#c9a85c', '#5a3a1c'];
const f = (as, H, S, C, A = '#e8dcc0', beard) => ({ as, H, S, C, A, beard });
const [PALE, FAIR, TAN, BROWN, DARK] = SKIN;
const NAMED = {
  // at sea
  'the Red Widow': f('innkeeper', '#1a1210', PALE, '#8a1c14', '#c8402a'), 'the Toll': f('harbourmaster', '#5a5a5a', PALE, '#8a8a86', '#c9a85c', '#8a8a8a'),
  'the Patience': f('netmender', '#5a3a1c', TAN, '#4a6a8a'), 'the Quiet Hand': f('hood', '#e8e6e0', '#0b0f13', '#c8c4b8', '#f4ead0'), 'The Floating Market': f('market', '#2a7a5a', BROWN, '#e8c040', '#ffd23a'),
  'The customs officer': f('harbourmaster', '#2a4e72', FAIR, '#2a4e72', '#ffd23a', '#5a3a1c'), 'The peddler': f('docker', '#4e6a26', TAN, '#c9a85c', '#c8402a', '#5a3a1c'), 'A man off a raft': f('fisher', '#8a5a2c', FAIR, '#e8dcc0', '#8a5a2c', '#8a5a2c'),
  'A fisherman': f('fisher', '#c8402a', BROWN, '#5a5a62', '#e8dcc0', '#2a1608'), 'The man in the boat': f('oldsalt', '#8a8a8a', TAN, '#7a2418'),
  // ashore
  'The clerk': f('harbourmaster', '#2a2622', PALE, '#5a5a62', '#e8dcc0', '#5a3a1c'), 'The keeper': f('oldsalt', '#c8c0b0', PALE, '#5a5a62'), 'A man in a blue coat': f('harbourmaster', '#2a4e72', FAIR, '#2f6a8a', '#ffd23a', '#5a3a1c'), 'A man at the press': f('docker', '#5a3a1c', TAN, '#4e6a26', '#c9a85c', '#2a1608'),
  Teo: f('fiddler', '#2a1608', BROWN, '#7a2418', '#c9a85c', '#2a1608'), Ilse: f('innkeeper', '#c9a85c', PALE, '#2f6a8a'), 'A woman, half asleep': f('netmender', '#c9a85c', BROWN, '#c8402a'), 'A man digging': f('docker', '#8a5428', TAN, '#e8dcc0', '#c9a85c', '#5a3a1c'),
  'The lamp-keeper': f('lamplighter', '#3a3448', TAN, '#5a5a62', '#ffd060'), Hesper: f('innkeeper', '#c8c0b0', PALE, '#2a4e72', '#ffd060'), 'The man by the fire': f('oldsalt', '#8a8a8a', BROWN, '#5a3818'), 'A sore loser': f('docker', '#7a2418', FAIR, '#5a5a62', '#c9a85c', '#8a5a2c'), 'Somebody at the next stall': f('netmender', '#4e6a26', BROWN, '#c9a85c'),
  'Ambrose Teague': f('oldsalt', '#e8e0d0', FAIR, '#7a2418'), 'Nell Wick': f('market', '#4e6a26', FAIR, '#8a5428', '#c9a85c'), 'Old Tansy': f('netmender', '#8a8a8a', DARK, '#4e6a26'), 'Odile Marr': f('innkeeper', '#2a1608', DARK, '#c9a85c'), 'Bram Coyle': f('docker', '#2a2622', FAIR, '#7a2418', '#c9a85c', '#7a2418'), 'Juno Cray': f('market', '#2a4e72', BROWN, '#e8dcc0'), 'Teodor Sill': f('watchman', '#5a5a62', TAN, '#2f6a8a', '#c9a85c', '#8a8a8a'),
  // passengers
  'Old Wendel': f('fisher', '#5a5a62', FAIR, '#8a5428', '#e8dcc0', '#c8c0b0'), 'Pippa Fairweather': f('market', '#c9a85c', PALE, '#2f6a8a'), 'Brother Ansel': f('fiddler', '#5a3a1c', TAN, '#5a3818', '#e8dcc0', '#5a3a1c'), 'Mags & Tully': f('netmender', '#7a2418', FAIR, '#2f6a8a'), 'Captain Ruy': f('harbourmaster', '#7a2418', BROWN, '#7a2418', '#ffd23a', '#2a1608'),
  'A quiet woman in grey': f('innkeeper', '#5a5a62', PALE, '#8a8a86', '#c8c0b0'), Pim: f('child', '#2a1608', TAN, '#e8dcc0'), 'Master Odo': f('harbourmaster', '#2a2622', PALE, '#2a2622', '#c8402a', '#8a8a8a'),
  // people with a story (harbourlife.js, harbourtales.js)
  'Ada the baker': f('innkeeper', '#8a5a2c', FAIR, '#e8dcc0'), 'Tilda and her dog': f('child', '#8a5a2c', PALE, '#c8402a'), 'Ines at the lamp': f('netmender', '#2a1608', TAN, '#2a4e72'), 'Nilo the boatbuilder': f('docker', '#c9a85c', BROWN, '#2f6a8a', '#e8dcc0', '#2a1608'), 'Old Sabe': f('oldsalt', '#e8e0d0', DARK, '#4e6a26'),
  'Lune who sings': f('innkeeper', '#2a1608', PALE, '#5a5a62'), 'Marisol the bride': f('innkeeper', '#2a1608', TAN, '#f4ead0'), 'Corvo who counts ships': f('watchman', '#2a2622', BROWN, '#5a3818', '#c9a85c', '#2a1608'),
  'Pim the under-clerk': f('harbourmaster', '#5a5a62', FAIR, '#e8dcc0', '#7a2418', '#e8b88a'), 'Mistress Oake': f('innkeeper', '#8a8a8a', FAIR, '#4e6a26'), 'Two gentlemen': f('harbourmaster', '#2a1608', PALE, '#c9a85c', '#c8402a', '#7a2418'), 'Dame Brannock': f('innkeeper', '#e8e0d0', PALE, '#c8402a', '#ffd23a'),
  'Ferris at the clock': f('fiddler', '#8a8a8a', FAIR, '#2a4e72', '#ffd23a', '#8a8a8a'), 'Sergeant Pell': f('harbourmaster', '#c8402a', TAN, '#c8402a', '#ffd23a', '#2a1608'), 'Josefa and the goat': f('market', '#c8402a', BROWN, '#4e6a26'), 'Old Mateus': f('oldsalt', '#c8c0b0', BROWN, '#c9a85c'), 'Nadia who cannot read': f('netmender', '#2f6a8a', TAN, '#e8dcc0'),
  'Tuck and Bo': f('child', '#c9a85c', FAIR, '#2f6a8a'), 'Sister Amparo': f('netmender', '#e8dcc0', TAN, '#2a2622'), 'Lemuel the lamp boy': f('child', '#2a2622', DARK, '#c9a85c'), 'Big Henrike': f('market', '#e8dcc0', PALE, '#7a2418'), 'Gorran the breaker': f('docker', '#5a5a62', DARK, '#5a3818', '#c9a85c', '#2a1608'), 'Doctor Quill': f('fiddler', '#c8c0b0', PALE, '#2a2622', '#c8402a', '#c8c0b0'),
  'The Marrow brothers': f('fisher', '#4e6a26', TAN, '#7a2418', '#c9a85c', '#5a3a1c'), 'Widow Tarn': f('netmender', '#2a2622', BROWN, '#5a5a62'), 'A woman with a broom': f('netmender', '#7a2418', BROWN, '#8a5428'), 'Ansel the glazier': f('docker', '#2a4e72', PALE, '#8a5428', '#e8dcc0', '#8a5a2c'), 'The Misses Vane': f('innkeeper', '#c8c0b0', PALE, '#8a5428', '#c8402a'),
};
NAMED.Vosk = NAMED['the Red Widow'];
const NEVER = new Set(PEOPLE.map((p) => p.name));
const CREW = ['fisher', 'netmender', 'market', 'docker', 'oldsalt', 'innkeeper', 'watchman', 'lamplighter'];   // who may be at the rail of a passing ship
const strOf = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
function dealt(key) {
  const r = mulberry32(Math.imul(strOf(key), 2654435761) >>> 0), pick = (a) => a[Math.floor(r() * a.length)], as = pick(CREW), hat = ['fisher', 'docker', 'market'].includes(as);
  return f(as, pick(hat ? HAT : HAIR), pick(SKIN), pick(CLOTH), pick(['#e8dcc0', '#c9a85c', '#c8402a']), pick(HAIR));
}
const cache = {};
/** { shut, open }: two little pictures (data URLs), or null for the ones who are never drawn */
export function faceOf(key) {
  if (NEVER.has(key)) return null;
  if (!cache[key]) { const q = SPEAKERS[key] ? { as: key, ...SPEAKERS[key] } : NAMED[key] || dealt(key); cache[key] = { shut: drawFace(q.as, q).toDataURL(), open: drawFace(q.as, q, true).toDataURL() }; }
  return cache[key];
}
/** for a card: the face, moving for as long as `text` takes to say (0: it has been said). The name is only its alternative text */
export function faceHtml(key, name, text = '') {
  const F = faceOf(key); if (!F) return '';
  const n = Math.ceil(text.length * 0.036 / 0.2 / 2) * 2, alt = String(name).replace(/"/g, '&quot;');
  return `<span class="said${n ? ' now' : ''}" style="--n:${n}"><img alt="${alt}" src="${F.shut}"><img alt="" src="${F.open}"></span>`;
}
export const FACE_KEYS = [...Object.keys(SPEAKERS), ...Object.keys(NAMED)];
