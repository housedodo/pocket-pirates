// Island fruit: gather it with E, sell it or use it for commissions.
// Fruit belongs to a water (owner, 2026-12-04: "let fruits be special to specific regions"): the sandbars of every water bear coconut;
// the jungle isles bear the fruit of their region (Tama banana, the Cays mango, the Reef pineapple, the Crown papaya). The Guild's and
// the Drowned's jungles bear nothing but coconut, so a Guild harbour buys all four of the others dear (systems/fruitmarket.js).
export const FRUIT_ORDER = ['coconut', 'banana', 'mango', 'pineapple', 'papaya'];
export const FRUITS = {
  coconut: { name: 'coconut', dark: 'hollow coconut', color: '#7a4a28', price: 4 },
  banana: { name: 'banana', dark: 'bone-white banana', color: '#f0d040', price: 4 },
  mango: { name: 'mango', dark: 'weeping mango', color: '#ee8a2a', price: 6 },
  pineapple: { name: 'pineapple', dark: 'many-eyed pineapple', color: '#e8b838', price: 7 },
  papaya: { name: 'papaya', dark: 'sunken papaya', color: '#f08a50', price: 5 },
};
/** the jungle fruit of each water; the Guild and the Drowned have none of their own */
export const REGION_FRUIT = { home: 'banana', free: 'mango', reef: 'pineapple', crown: 'papaya' };
/** the fruit an island bears: sandbars coconut, a jungle the fruit of its water (coconut where the water has none) */
export const fruitOf = (d) => (d.type === 'sandbar' ? 'coconut' : REGION_FRUIT[d.region] || 'coconut');
/** does this water grow it? (a fruit grown here is cheap here; one that is not is dear) */
export const grownIn = (region, f) => f === 'coconut' ? true : REGION_FRUIT[region] === f;
export const fruitName = (f, dread) => (dread > 0.5 ? FRUITS[f].dark : FRUITS[f].name);
export const plural = (word, n) => (n === 1 ? word : word.endsWith('y') ? word.slice(0, -1) + 'ies' : word.endsWith('o') ? word + 'es' : word + 's');
