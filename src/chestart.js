// A chest's makes, and the little pictures of what was in it. The chest itself is modelled: at the dig in tables/digscene.js, in the world
// in chestmodel.js.
export const LOOKS = 7;   // makes: 0 oak and brass, 1 iron frame, 2 flaking paint, 3 tarred sea chest, 4 iron strongbox, 5 driftwood crate, 6 faded blue coffer

/** the find, drawn about 14 wide at (x, y) top-left; `px(x, y, w, h, colour)` paints */
export function drawFind(px, kind, x, y) {
  const o = '#2a1c0c';
  switch (kind) {
    case 'chart': px(x, y + 1, 14, 2, '#c8a868'); px(x + 1, y + 2, 12, 9, '#e8d4a0'); px(x, y + 10, 14, 2, '#c8a868'); px(x + 3, y + 5, 3, 1, '#4a3a20'); px(x + 5, y + 6, 4, 1, '#4a3a20'); px(x + 9, y + 5, 1, 1, '#4a3a20'); px(x + 9, y + 7, 3, 3, '#b82a2a', 0); px(x + 10, y + 8, 1, 1, '#e8d4a0'); break;
    case 'goods': px(x + 3, y, 8, 3, '#e8cc70'); px(x + 5, y, 1, 2, '#c8a848'); px(x + 1, y + 3, 12, 9, '#a8743a'); px(x + 1, y + 3, 12, 1, '#d09a58'); px(x + 1, y + 6, 12, 1, '#6a4418'); px(x + 1, y + 9, 12, 1, '#6a4418'); px(x + 1, y + 11, 12, 1, o); px(x + 1, y + 3, 1, 9, '#6a4418'); px(x + 12, y + 3, 1, 9, '#6a4418'); break;
    case 'part': px(x + 2, y + 3, 10, 8, '#e8dcc0'); px(x + 2, y + 3, 10, 1, '#fff8e0'); px(x + 2, y + 6, 10, 1, '#8a6a38'); px(x + 2, y + 9, 10, 1, '#8a6a38'); px(x + 11, y + 1, 1, 8, '#c0c4cc'); px(x + 11, y, 1, 1, '#fff'); px(x + 2, y + 10, 10, 1, '#b8a888'); break;
    case 'plank': px(x, y + 4, 14, 5, '#b88848'); px(x, y + 4, 14, 1, '#dcae6c'); px(x, y + 8, 14, 1, '#7a5222'); px(x + 2, y + 6, 5, 1, '#8a5a28'); px(x + 8, y + 5, 4, 1, '#8a5a28'); px(x + 11, y + 6, 2, 2, '#4a2e10'); break;
    case 'page': px(x + 3, y, 9, 12, '#e8d8b0'); px(x + 10, y, 2, 2, '#c8b078'); for (let i = 0; i < 4; i++) px(x + 5, y + 3 + i * 2, 5 - (i % 2), 1, '#6a5030'); px(x + 9, y + 9, 2, 2, '#b89860'); break;
    case 'curio': px(x + 4, y + 4, 6, 1, '#c9a03c'); px(x + 3, y + 5, 1, 4, '#c9a03c'); px(x + 10, y + 5, 1, 4, '#c9a03c'); px(x + 4, y + 9, 6, 1, '#c9a03c'); px(x + 4, y + 5, 1, 1, '#f0d070'); px(x + 6, y + 1, 3, 3, '#c03030'); px(x + 6, y + 1, 1, 1, '#f08080'); px(x + 5, y + 4, 4, 1, '#7a5a1c'); break;
    case 'jar': px(x + 4, y, 6, 2, '#6a4a2a'); px(x + 4, y + 2, 6, 1, '#7a2020'); px(x + 3, y + 3, 8, 9, '#4a6a60'); px(x + 4, y + 4, 1, 6, '#8ab0a0'); px(x + 5, y + 7, 4, 3, '#1a2a28'); px(x + 3, y + 11, 8, 1, o); break;
    case 'cache': px(x + 5, y, 4, 3, '#8a5a2a'); px(x + 4, y, 6, 1, '#5a3a18'); px(x + 3, y + 3, 8, 9, '#a05a28'); px(x + 4, y + 4, 1, 7, '#d08848'); px(x + 5, y + 6, 4, 3, '#e8d8b0'); px(x + 3, y + 11, 8, 1, o); break;
    case 'shot': for (const [bx, by] of [[1, 6], [8, 6], [4, 1]]) { px(x + bx, y + by, 5, 5, '#3a3a44'); px(x + bx + 1, y + by + 1, 2, 2, '#7a7a88'); px(x + bx + 3, y + by + 4, 2, 1, '#1a1a22'); } break;
    default: px(x + 1, y + 8, 12, 3, '#7a5a14'); px(x + 2, y + 5, 7, 3, '#c9a03c'); px(x + 2, y + 5, 7, 1, '#ffd23a'); px(x + 3, y + 3, 7, 3, '#c9962a'); px(x + 3, y + 3, 7, 1, '#ffe680'); px(x + 9, y + 6, 4, 4, '#ffd23a'); px(x + 10, y + 7, 2, 1, '#fff0a0');   // coin
  }
}
