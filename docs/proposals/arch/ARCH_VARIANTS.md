# The Arch: four other stones (2026-12-29)

Same outline, different stone and texture. Not in the game; the owner chooses.

1. Basalt columns, orange lichen.
2. White chalk with flint bands and turf.
3. Banded red sandstone, wind-worn ledges.
4. Granite blocks with moss.

Pictures: `arch_variants_wide.png`, `arch_variants_close.png`.

The owner kept the honey limestone (2026-12-29), worn at the ends. The patch applies to commit 5f7a909.

To see one: `git apply docs/proposals/arch/variants.patch`, then set `window.__archVariant = 1..4` before the game loads. The patch is a trial:
the chosen one should be written into `src/systems/arch.js` on its own, without the switch.
