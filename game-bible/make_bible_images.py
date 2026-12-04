"""Picks the bible's screenshots from docs/, shrinks them to JPEG and writes images.json for build_bible_html.cjs.
   python3 game-bible/make_bible_images.py [out.json]   (default: game-bible/images.json; needs Pillow)"""
import base64, io, json, os, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs')
S, C = 'store/screenshots/', 'captures/'
SEL = {
 'cover': [('store/hoist_cover_1260x1000.png', 'The cover: the Merry Gull under the HOIST title')],
 '00': [('store/itch/page/banner_scene.png', 'Dusk off the home waters'),
        (S+'07_night.png', "Night at sea: the Gull's iron-framed lanterns lit")],
 '01': [(S+'01_sailing.png', 'Sailing in Home Sound: the wind ring at the top right'),
        (S+'03_fishing.png', 'Fishing: the cast and the timing ring'),
        (S+'04_probing.png', "Digging: probing the beach for the riddle's chest"),
        (S+'06_storm.png', 'A storm: wear on the hull and sails grows with dread'),
        (C+'round2/widow_followup.png', 'The Red Widow alongside: let her board, pay double, or fight')],
 '02': [(C+'harbour_final/cork_and_twine.png', "The Harbourmaster's board: cork and twine (owner's pick, 2026-12-02)"),
        ('proposals/region_looks_ingame.png', "Each region's own light, in game"),
        ('proposals/fish_portraits.png', "The catch book's pixel fish portraits"),
        (C+'round2/ghosts_book.png', "The Ship's book: Crew and stores, and Half seen"),
        (C+'harbour_calm/crown_board.png', 'A Crown harbour with the board open (Customs Pier)'),
        (S+'05_chart.png', 'The chart: the inked portolan of Home Sound')],
 '03': [(C+'table_book_read.png', 'The Table by the Water: the book read aloud'),
        (C+'ending_clean_page.png', 'The Clean Page ending card'),
        (C+'ending_lower_in_the_water.png', 'Lower in the Water ending card'),
        (C+'round2/ghost_caleuche_close.png', 'A ghost ship of legend, half seen'),
        (C+'six_islands/corpse_dusk.png', 'The Corpse Light at dusk')],
 '04': [(S+'02_harbour_board.png', 'Harbour Tama, home'),
        (C+'six_islands/saltwrack.png', 'Saltwrack Point: stilt huts and the lighthouse'),
        (C+'six_islands/gloomhaven.png', 'Gloomhaven Isle'),
        (C+'six_islands/caravan.png', 'Caravan Reef: trade only'),
        (C+'six_islands/depths.png', 'The Shimmering Depths'),
        (C+'six_islands/corpse.png', 'The Corpse Light'),
        (C+'six_islands/dagon.png', "Dagon's Rest")],
 '05': [(C+'harbour_calm/velto_board.png', 'Harbour Velto: jobs on the board'),
        (C+'harbour_calm/crown_market.png', 'A Crown market: prices remember what you sold'),
        (C+'round2/corpse_lanterns_lit.png', 'Lanterns on the Corpse Light, lit and dark'),
        ('trailer/demo90/ov-dark.png', '"Somebody left a light on."')],
}
out = {}
for k, lst in SEL.items():
    out[k] = []
    for f, cap in lst:
        im = Image.open(os.path.join(ROOT, f)).convert('RGB'); im.thumbnail((1400, 1100))
        b = io.BytesIO(); im.save(b, 'JPEG', quality=74, optimize=True, progressive=True)
        out[k].append({'src': 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), 'cap': cap, 'file': 'docs/' + f, 'w': im.width, 'h': im.height})
dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'images.json')
json.dump(out, open(dst, 'w')); print('wrote', dst)
