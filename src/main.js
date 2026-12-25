import { chip, coins, nope, voice, mara, written } from './ui/tell.js';
import { harbourKit, familyHouse, familyBuilding } from './housefamilies.js';   // static: a dynamic import splits the single-file build (scripts/single.py)
import { FLORA, FLORA_KINDS } from './flora.js';
import { broadleaf } from './isleforms.js';
import { phaseAt } from './systems/moon.js';
import * as THREE from 'three';
import { clamp, smoothstep, angleDiff, mulberry32, hash2 } from './util.js';
import { regionLook, regionWeights } from './systems/regionlook.js';
import { setDecorDay } from './regiondecor.js';
import { regionAt, caysQuiet, jobPay, onTime, crownLine, inLane, lampDead, RELIGHT_OIL, MARK_WAIT } from './regions.js';
import { reefTick } from './systems/reef.js';
import { lanternTick } from './systems/lantern.js';
import { drownedTick } from './systems/drowned.js';
import { sampleStage, stageOf, DARK_THRESHOLD, dreadAtDistance, dreadWithPeak, strataIndex } from './palette.js';
import { U, mats } from './psx.js';
import { WATER, NISL, waveHeight } from './ocean.js';
import { setLampRule } from './world.js';
import { keepIsles } from './clearings.js';
import { World, mistMat, villager, VILLAGERS, houseKind, HOUSES, shoreR, lighthouseKind, palm } from './world.js';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { Ship } from './ship.js';
import { AudioBus } from './audio.js';
import { sfx } from './sfx.js';
import './mixer.js';
import './studio.js';
import './title.js';
import { numberWord } from './greetings.js';
import { isOpen } from './gates.js';
import { DigGame } from './digging.js';
import { lootFor, bottleNote, barrelLoot } from './lore.js';
import { Weather } from './weather.js';
import { Fauna } from './fauna.js';
import { Drift } from './systems/drift.js';   // flotsam and bottles on the currents (docs/life/05_animals_and_drift.md)
import { Companion } from './companion.js';
import { Caves } from './caves.js';
import './cavescene.js';
import { Threads } from './threads.js';
import { THREAD_IDS } from './marks.js';
import { shippingTick } from './systems/shipping.js';
import { Traffic } from './traffic.js';
import { SeaFeatures } from './seafeatures.js';
import { repOf, bearingName, nearby, questProgress, questNeed, fruitOf, fruitName, plural } from './jobs.js';
import { Logbook, stampNotes } from './logbook.js';
import { Hut } from './hut.js';
import { passengerTalk } from './passengers.js';
import { sectorAt } from './sectors.js';
import { KINDS } from './traffic.js';
import { Fishing } from './fishing.js';
import { Combat } from './combat.js';
import './sectors.js';
import { markSeen, isKnown, levels as clueLevels, tableOpen } from './clues.js';
import { tableOptions, ENDINGS, EPILOGUE, ARRIVAL, ARRIVAL_BARE, SAILED, thrownToday, EDGE_ASK } from './table.js';
import { cardFor, dreamsSetup, unpixelate } from './endcards.js';
import { RIB_POOL, inRibPool } from './ribcage.js';
import { NAMED_SEED } from './namedisles.js';
import { humGame, playShot, walkBack, endScenesTick, releaseLive, hold } from './systems/endscenes.js';   // the three endings that are played, not shown (owner 2026-12-20)
import { ritualTick, ritualLook, tableGctx, snapshotTable, tableAgain, tableThrow, onEnding, gameOver, initEndgame, guitarTick, guitarDread, unseenTick, unseenDread, bellsStopped, endQuiet, seatPanTick, startSeat } from './systems/endgame.js';
import { paintStill } from './cavescene.js';
import { Objectives, MUSINGS, MAIN_GOALS, THROWS, homesReached, unlocked, gateRadius, goalText, goalReached } from './objectives.js';
import { hutTick, initHuts, spent, throwOver, tone } from './systems/hutmove.js';
import { told } from './systems/hutword.js';
import { storyOn } from './stories.js';
import { slipTick, lineFor, level, warnBetween } from './ui/between.js';
import { homeTick as homeChange, maraSilent } from './systems/homecoming.js';
import './customize.js';
import { Wind } from './wind.js';
import { WindFX } from './windfx.js';
import './windmeters.js';
import { eerieTick } from './pixelui.js';
import { applyTimeOfDay, advanceTime, tod, NIGHT_SET, NIGHT_VIEWS } from './daynight.js';
import { computeMods } from './upgrades.js';
import { towTick } from './systems/tow.js';
import { workshopsTick } from './workshops.js';
import { customsAtSea } from './systems/customs.js';
import { hasTrait, drawCard, renderCard, setDieWear } from './tabletop.js';
import './fishing.js';
import { Sighting, SIGHTS } from './sighting.js';
import { pushOut } from './solids.js';
import { Abyss, EFFECTS } from './abyss.js';
import { Places } from './places.js';
import { LM } from './landmarks.js';
import { SeaPlay } from './seaplay.js';
import { Glimpse } from './glimpse.js';
import { installGamepad } from './gamepad.js';
import { installInput, helpText, rumbleTick } from './input.js';   // remapping, prompts by device, rumble (G-18 to G-20)
import { Wake } from './wake.js';
import { SeaFoam } from './seafoam.js';
import { Spray } from './spray.js';
import { Secrets, TALES } from './secrets.js';
import { IslandSigns } from './islandsigns.js';
import { oilCap } from './oil.js';
import * as life from './harbourlife.js';
import { firstTime, CUSTOMS_SLIP } from './customs.js';
import './newspaper.js';
import './localgames.js';
// the core layers (config <- state <- engine) and the small shared systems; see docs/ARCHITECTURE.md
import { params, store, saved, PINNED, DEV, settings, session, SAVE_KEY, SETTINGS_KEY, THREADS_KEY } from './core/config.js';
import { state, trimState } from './core/state.js';
import { rt, G } from './core/runtime.js';
import { renderer, post, scene, camera, ocean, sky } from './core/engine.js';
import { $, promptEl, promptTxt, promptBar, promptFill, toastsEl, debugEl, helpEl, chartEl, harbourEl, pauseEl, shipEl, toast , setToastHold, flushToasts, setText, setWidth } from './ui/dom.js';
import { WEEK, weekday, isMarketDay, isLanternNight, isFestival, lowWater, waterAt, nightKey } from './systems/calendar.js';
import { addMark, clearMark, keep } from './systems/storyflags.js';
import { tunePan, lullDread, lullabyTick, playersEar } from './systems/lullaby.js';
import { lostTick, LOST_CARDS, lostSeen } from './systems/lostsailors.js';
import { buildBiome } from './concepts.js';   // dev concept scenes (__game.biome)
import { edgeTick, startEdge, edgeFog, edgeWokeLine, inEdgeHole } from './systems/edge.js';
import { buildRaven } from './ravenship.js';   // the Pained Raven (ravenhulk.js builds it live; __game.raven is the test hook)
import { PITCH_MIN, updateCamera, initCamera1, initCamera2, camInput } from './ui/camera.js';
import { titleEl, startTitle, titleCam, titleKey, INTRO_DUR, endIntro, skipIntro, begin, initTitle1, initTitle2 } from './ui/title.js';
import { fsEl, fsOk, toggleFullscreen, nightViewNow, showPauseMain, pauseBack, mixer, studio, soundSituation, initPause1, initPause2 } from './ui/pause.js';
import { renderYard, initShipyard } from './ui/shipyard.js';
import { hailShip, renderShipTrade, initShipTrade } from './ui/shiptrade.js';
import { placesView, placesTick, placesKey, placeBack, placeOpen, placeWants, openPlace } from './ui/harbourplaces.js';
import { quayTick } from './systems/quaytalk.js';
import { mendStage, rebuildLog, devMend } from './systems/rebuild.js';
import { renderHarbour, lettersAt, PETS, companions, petOffer, takePet, tabOpened, initHarbour } from './ui/harbour.js';
import { playerHit, dangerTick, followerTick, setStandingMark } from './systems/danger.js';
import { reading as conductReading, extreme } from './systems/conduct.js';
import { chairLines, bookLines, seated, CHAIRS, LAST } from './seats.js';
import { seatStep } from './systems/seats.js';
import { playLastErrand } from './systems/lasterrand.js';
import './seatart.js';
import { mark as standingMarkFn } from './systems/standing.js';
import { charterTick, onRoad, charterDebug } from './systems/charter.js';
import { HUT_NOTES, perrinNote, hutNod, revealHut, showDemoEnd, fogLost, WHITE_MIST, seamTick, clueTick, seaGate, seaTick, oilOn, freeCaysNow, oilTick, SAIL_LIMIT, sailTick, toggleLamp, buyOil, tackTick, hurtPlayer, onHitEnemy, initStoryBeats } from './systems/storybeats.js';
import { getInteract, tryInteract, anchorTick, digLeaveTick } from './systems/interact.js';
import { bottleWord, bottleDue, passengerWord } from './systems/hutword.js';
import { rLetter, letterDue } from './systems/rletters.js';
import { chestAdd, findLook } from './chest.js';
import { callTick, pickCall, startCall } from './systems/calls.js';
import { signalTick } from './systems/hailsignal.js';
import { bubbleTick, bubbleHas } from './ui/hailbubble.js';
import { stillLine, deepUseState } from './systems/deepuse.js';
import { eventTick, EVENTS, eventCard } from './systems/seaevents.js';   // hearing of the hut (T2)
import { leadTick, leaderDesc, offLine } from './systems/leadlight.js';   // the Halved Isle by light
import { passesTick, wallPass, ribsLull } from './systems/passes.js';
import { seaSpot } from './systems/sealog.js';
import { voyageTick, moodMods } from './systems/voyage.js';
import { newsTick } from './systems/news.js';
import { shelvesNear } from './systems/shallows.js';
import { crewTick, spawnCrew } from './systems/raiders.js';
import { crewLifeInit, crewLifeTick, crewLifeDebug } from './systems/crewlife.js';
import { plentyLevel, eventOf, harboursTick, feelOf, fedOf } from './systems/harbours.js';
import { havenTick, havenDebug, havenOpen } from './systems/foghaven.js';
import { seaFrame } from './seaclear.js';
import { namedDread, namedSolids, namedTick } from './systems/namedplaces.js';
import { megaTick, megaSolids, megaNoLife, megaWind, megaHour, megaHush } from './systems/megaliths.js';
import { markTick } from './systems/markbirds.js';   // the gulls over the empty patch of sea (systems/mark.js)
import { stareDev } from './systems/stare.js';   // dev: __game.stare('arm' | 'now' | 'reset')
import { avertedSpawn } from './systems/averted.js';   // dev: __game.averted()   // the four monumental places   // the six named places (namedisles.js)
import { GhostShips } from './ghostships.js';   // the six island ships are ghost ships of legend now (CANON 2026-12-02)
import { FarIsle } from './farisle.js';   // the isle that is never reached (farisle.js)
import { Wonders } from './wonders/index.js';   // six wrong things on the open sea, once each for now (src/wonders/)
import { tradeOn } from './systems/trade.js';
import { moonTick, litAt } from './systems/moon.js';
import { gatherTick } from './systems/gather.js';
import { ownYardEl, renderOwnYard, ownYardTick } from './systems/ownyard.js';
import { deepTick, deepSwell } from './systems/deepseas.js';   // stores, the crew's spirits, night nerves (owner, 2026-11-23)
import { gearTick, gearDrag, savePos, initDive, diveElement, diveClosed } from './systems/gearplay.js';   // the diving bell and the ship's boat (owner, 2026-11-23)   // the other ways through (T4)
import { econ, econTick, econLine } from './systems/econ.js';   // ?econ=1: gold per hour by source (G-25)
import { after, laterTick, laterPending } from './systems/later.js';
import { ringNoon, noonBellTick, noonPending } from './systems/noonbell.js';
import { homeShift, homeTick, homeLook, HOME_R, HOME_OUT } from './systems/home.js';
import { HomeMarks } from './systems/homemarks.js';
import { lineLate, laneOars, pennantsAt } from './systems/crown.js';
import { farLightTick, LIGHTS_LINE, LAMP_OUT_FAR } from './systems/farlights.js';
const GLIMPSE_WAIT = 30, OPEN_WATER = 90;   // seconds of open sailing before the diver; clear of every shore by this much
/** true when no shore is within OPEN_WATER and no fog closes in: the diver needs the open sea round him */
function openWater(p) {
  if (rt.gateFog > 0.05 || places.fog > 0.05 || (places.bankFog || 0) > 0.05 || rt.lostK > 0.05) return false;
  for (const isl of world.islands.values()) { const d = isl.desc; if (Math.hypot(d.x - p.x, d.z - p.z) - (d.r || 0) < OPEN_WATER) return false; }
  return true;
}
const VIEW_FAR = 1.25, VIEW_NEAR = 1.2;   // the whole sea's view distance over the palette's (owner, 2026-12-02: islands showed only when you were on top of them)
/** 0..1: how much moonlight reaches the deck tonight: the moon's phase (NIGHT_VIEWS light), less under rain, fog and storm cloud */
function moonSeen(w) { const L = NIGHT_VIEWS[NIGHT_SET.view].light, m = clamp((L - 0.08) / (0.36 - 0.08), 0, 1); return m * (1 - 0.7 * clamp(Math.max(w.rain || 0, w.fog || 0, w.storm || 0), 0, 1)); }
import { raceTick, holdRegatta, raceNow } from './systems/race.js';
import { uncannyLook, uncannyTick, oarStroke, darkOf } from './systems/uncanny.js';
import { sightTick, sightUp, sightTarget, sightDread, sightReal, sightWave, sightFair, sightHour, sightRender, sightDebug, stopSight } from './systems/sights.js';   // the sights, once each (dev: __game.sight('night'|'fog'|'glitch'|'mirror'|'eye'))
import { omenTick } from './systems/omens.js';   // wildlife-events: six text-free omens (dev: __game.omen('school'|'horizon'|'glitter'|'hung'|'gull'|'still'))
import { seacraftTick, glassE } from './systems/seacraft.js';   // the glass, working water, the wrack, running dark, salvage, deck cargo   // the slow-burn drift and the pursuit (owner, 2026-12-10)
import { LANDING, landThrow, landedAt } from './systems/landing.js';
import { trackTarget, etaText, slipInfo, drawCompass, updateTracker, initHud, followNext } from './ui/hud.js';
import { initDevStudio } from './ui/devstudio.js';   // F10 (dev builds only)
import { initSinkCapture, sinkTick } from './systems/sinkcapture.js';   // F2: the sinking capture (dev builds only)
import { LOCALS, localGames, pig, maraMood, openCard, caveScene, COLOUR_DEEP, COLOUR_SHALLOW, openCave, tabletopTick, initEncounters } from './ui/encounters.js';

// G-REGISTRY START (generated): what main.js lends the modules under it, read at call time
Object.defineProperties(G, {
  CHART_NOTES: { get: () => CHART_NOTES },
  INTRO_DUR: { get: () => INTRO_DUR },
  LOCALS: { get: () => LOCALS },
  abyss: { get: () => abyss },
  audio: { get: () => audio },
  autosave: { get: () => autosave },
  saveNow: { get: () => saveNow },
  saveData: { get: () => saveData },
  buyOil: { get: () => buyOil },
  cardEl: { get: () => cardEl },
  caveEl: { get: () => caveEl },
  caves: { get: () => caves },
  closeModal: { get: () => closeModal },
  combat: { get: () => combat },
  completeJobIfHere: { get: () => completeJobIfHere },
  costMul: { get: () => costMul },
  dreamCost: { get: () => dreamCost },
  eventQuiet: { get: () => eventQuiet },
  falseRumour: { get: () => falseRumour },
  fishing: { get: () => fishing },
  fsEl: { get: () => fsEl },
  giveMap: { get: () => giveMap },
  hurtPlayer: { get: () => hurtPlayer },
  lateTell: { get: () => lateTell },
  laterOK: { get: () => laterOK },
  lifeOn: { get: () => lifeOn },
  localGames: { get: () => localGames },
  objectives: { get: () => objectives },
  oilOn: { get: () => oilOn },
  onbQuiet: { get: () => onbQuiet },
  openModal: { get: () => openModal },
  perrinNote: { get: () => perrinNote },
  pig: { get: () => pig },
  pigEl: { get: () => pigEl },
  places: { get: () => places },
  refreshMods: { get: () => refreshMods },
  revealAround: { get: () => revealAround },
  sea: { get: () => sea },
  seaplay: { get: () => seaplay },
  seeClue: { get: () => seeClue },
  ship: { get: () => ship },
  showDemoEnd: { get: () => showDemoEnd },
  sighting: { get: () => sighting },
  threadChoice: { get: () => threadChoice },
  threads: { get: () => threads },
  titleCam: { get: () => titleCam },
  traffic: { get: () => traffic },
  weather: { get: () => weather },
  wind: { get: () => wind },
  world: { get: () => world },
  yardEl: { get: () => yardEl },
  PETS: { get: () => PETS },
  dayLine: { get: () => dayLine },
  digGame: { get: () => digGame },
  frameVillage: { get: () => frameVillage },
  hailShip: { get: () => hailShip },
  lettersAt: { get: () => lettersAt },
  onbAll: { get: () => onbAll },
  openCard: { get: () => openCard },
  openCave: { get: () => openCave },
  openTable: { get: () => openTable },
  petOffer: { get: () => petOffer },
  readArch: { get: () => readArch },
  secretFound: { get: () => secretFound },
  secrets: { get: () => secrets },
  taleAt: { get: () => taleAt },
});
// G-REGISTRY END

// ---------------------------------------------------------------- params, save, settings (core/config.js), the voyage's state (core/state.js)

// ---------------------------------------------------------------- renderer & scene (core/engine.js)
setDecorDay(state.dayN); rt.decorDay = state.dayN;   // the Reef's shoals as they lie today (regiondecor.js)
keepIsles([state.story.ownyard?.id, state.story.colour?.src?.id]);   // an older save's own yard or spring on a cleared isle stays
const world = new World(scene, state.seed, state.dug);
world.darkOf = (d, dark) => darkOf(d, dark, DARK_THRESHOLD);   // each island turns dark at its own dread (systems/uncanny.js)
world.lampDone = (id) => !!state.story.lampsOut?.[id]; world.lampDoneSet = (id) => { (state.story.lampsOut ||= {})[id] = 1; };   // the lonely lamps go out once (world.js lonelyLamp)
setLampRule((d) => lampDead(state, d, nightKey()));   // the Lantern Guild's dead lights (regions.js)
const ship = new Ship(scene); crewLifeInit(ship);   // the crew's own life on deck (systems/crewlife.js)
const audio = new AudioBus();
audio.layerSeed = state.seed; if (DEV && params.get('musicpace')) audio.layerPace = Math.max(0.1, +params.get('musicpace') || 1);   // the stage-1 instruments arrive in a per-voyage order
sfx.play = (k, o) => audio.play(k, o);
for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { if (audio.ctx && audio.ctx.state === 'suspended' && rt.modal !== 'pause') audio.ctx.resume(); });   // browsers start audio muted until a click or key
audio.muted = settings.muted; audio.userVol = { music: 1, amb: 1, sfx: 1, ...(settings.vol || {}) };
const wind = new Wind(state.windT);
const weather = new Weather(scene);
const windfx = new WindFX(scene);
const places = new Places(scene);    // the hand-made islands: barriers, the fog bank, going ashore, far labels
const seaplay = new SeaPlay(scene);  // gusts to catch and currents to ride
const shipWake = new Wake(scene, { len: 5.2, beam: 1.5 });   // the V wake and bow wave (wake.js)
const seaFoam = new SeaFoam();   // the churned water and the true coast for the surf (seafoam.js)
const bowSpray = new Spray(scene);   // spray thrown from the stem when the bow drives into a wave (spray.js)
const secrets = new Secrets(scene, world, state.seed);   // the Kestrel, low-tide wrecks, smoke, the dusk watcher, birds (secrets.js)
const islandSigns = window.__BUILD === 'demo' ? null : new IslandSigns(scene, world, { skip: (d) => { const r = secrets.roll(d); return !!(r.camp || r.tide); } });   // a castaway's fire, smoke and hut on a few beaches, by the day count (islandsigns.js)
const glimpse = new Glimpse(scene);  // one wrong moment on the way home from the hut
rt.glimpseWait = 0, rt.sunScale = 1;
// ---- the quiet window: no random remark, musing, passenger chatter or thread line from Mara or anyone else while the hut is near
// (about 30 s of sailing out), from the first throw until the diver has come and gone, and for 30 s after the hut or the diver.
rt.quietUntil = 0;   // tNow
/** the small tells that only the captain has company (CANON 2026-11-12: nobody sees or hears Mara but the captain): each once,
 *  full game only, after the first throw at the hut, never inside the quiet window. Nobody remarks on them. */
setToastHold(() => !rt.modal && (glimpse.active || !!rt.edge || (state.story.demoEnd === 'pending' && !state.story.glimpse) || rt.tNow < rt.quietUntil));   // messages wait (ui/dom.js)
function lateTell() { return !!(state.hut && state.hut.rolls.length) && !eventQuiet(); }
function eventQuiet() {
  const st = state.story;
  return glimpse.active || (st.demoEnd === 'pending' && !st.glimpse) || rt.tNow < rt.quietUntil || endQuiet() || sightUp();   // and the Table's approach, the turned world (systems/endgame.js)
}
rt.seaWave = 1;
const fauna = new Fauna(scene, world); G.fauna = fauna; const drift = new Drift(scene, world);
const traffic = new Traffic(scene, world, state.seed);
const ghosts = new GhostShips(scene, { world, region: (x, z) => regionAt(x, z, state.seed), canSpeak: () => laterOK() && !eventQuiet() && !objectives.mate.busy, say: (t) => objectives.mate.aside(t) });   // full game, seed 1337 only (ghostships.js)
const farIsle = new FarIsle(scene, { world });   // full game, seed 1337 only (farisle.js)
const wonders = new Wonders(scene, { world });   // full game, seed 1337 only (src/wonders/)
traffic.holdRegatta = () => holdRegatta(world, ship);   // the Sunday race in Home Sound (systems/race.js)
const homeMarks = new HomeMarks(scene, world, traffic, state.seed, secrets.kestrel);   // three boats on their marks by day (systems/homemarks.js)
traffic.onCustoms = () => {   // a Crown customs cutter has looked in the hold (regions.js)
  if (customsAtSea()) { audio.play('ui', { vol: 0.5 }); return; }   // spice in the hold: she may take it (systems/customs.js)
  const j = state.job;
  if (j && j.dark) { state.job = null; crownLine(state, 'black'); (chip('crate', '-1', { bad: true }), voice('The customs officer', 'We will keep this one, Captain. It goes in the book.')); }
  else { state.gold += 5; (coins(5), voice('The customs officer', 'Papers in order. Mind how you go.')); if (firstTime(state, 'slip')) state.notes.push({ text: CUSTOMS_SLIP, dark: false }); }   // the slip, kept in the log (customs.js, L-08)
  audio.play('ui', { vol: 0.5 });
};
const sea = new SeaFeatures(scene, world, state.seed, state.collected);
const sighting = new Sighting(scene);
sighting.onEvent = (c, dist, dt) => eventTick(c, dist, dt); sighting.onShoalGone = () => { rt.shoalNear = false; };
sighting.onLost = (card, what) => { if (what === 'line') { lostSeen(card); (card.id === 'lost_dig' ? voice('A man digging', 'Nearly there.') : mara(card.id === 'lost_hook' ? 'hook' : 'berth')); } };   // the lost sailors: things on the water, no card (2026-11-19)
const caves = new Caves(scene, world, state);
const threads = new Threads(scene, world, state);
// the Tide of Threads: which threads this voyage has awake. In the dev build the title screen can choose (or ?threads=colour,bell / all / none)
function threadChoice() {
  const q = params.get('threads');
  if (q) return q === 'all' ? [...THREAD_IDS] : q === 'none' ? [] : q === 'seeded' ? null : q.split(',').filter((id) => THREAD_IDS.includes(id));
  if (DEV) { const c = store.get(THREADS_KEY); if (c && c.mode === 'chosen') return c.ids || []; if (c && c.mode === 'none') return []; }
  return null;
}
threads.setup(threadChoice());
threads.bind({
  after: (s, fn) => after(s, fn),   // story delays on the game's clock (systems/later.js)
  openCard: (c) => openCard(c), seeClue: (id) => seeClue(id), camera: (o) => { rt.camOverride = o; }, modal: () => rt.modal,
  get state() { return state; }, audio, ship, addMark, clearMark, keep,
  say: (t) => { if (!objectives.mate.busy) objectives.mate.say(t); },
  openScene: (kind, id) => openCave({ id, kind }), low: () => lowWater(), night: () => tod.night, bearing: (dx, dz) => bearingName(dx, dz),
  refreshMods: () => refreshMods(),
  cool: () => { for (const r of Object.values(state.rep)) r.visits = Math.max(0, r.visits - 2); },
  setLook: (c) => { state.custom = { ...state.custom, ...c }; ship.setCustom(state.custom); },
  teleport: (d) => { const dk = d.dock || { x: 0, z: 0 }; ship.pos.set(d.x + dk.x, 0, d.z + dk.z); ship.speed = 0; ship.vel = null; state.pos = { x: ship.pos.x, z: ship.pos.z, h: ship.heading }; },
});
{ const h = world.desc(0, -1); if (h) caves.force(h, 3); }
const combat = new Combat(scene, fauna);
sea.syncQuests(state.quests.filter((q) => q.id === state.tracked));
traffic.onEvent = (what) => {
  if (!laterOK()) return;   // market and regatta wait for the tutorial
  if (what === 'regatta') { if (!state.hints.regattaSeen && laterOK() && !eventQuiet()) { state.hints.regattaSeen = true; after(2.5, () => objectives.mate.aside('A regatta! Look at them go. I wonder who they are racing, and who is giving the prize.')); } }
};
fauna.onSpot = (what) => {
  seaSpot(what);   // the Ship's book sketches it (systems/sealog.js)
  if (!laterOK()) return;   // no dolphins or whales for the first goals
  const k = what === 'migration' ? 'whales' : what; state.stats[k] = (state.stats[k] || 0) + 1;
  // no message: the sea just has them (owner, 2026-11-13); they still count for the stats and the sea goals
  if (what === 'migration' && !state.hints.migrationSeen && laterOK() && !eventQuiet()) { state.hints.migrationSeen = true; after(2.5, () => objectives.mate.aside('They are all going the same way, Captain. East. Every one of them. As if they were called.')); }
};
audio.musicOn = !settings.musicOff;

// a new voyage begins moored alongside Tama's pier with the sails furled, as if you had just come aboard
if (!saved && !params.has('x')) {
  const d = world.desc(0, -1), th = Math.PI / 2, r = shoreR(d, th) + 9;
  state.pos = { x: d.x + Math.cos(th) * r + Math.sin(th) * 9, z: d.z + Math.sin(th) * r - Math.cos(th) * 9, h: Math.atan2(Math.cos(th), -Math.sin(th)) };
  ship.trim = 0;
}
ship.pos.set(state.pos.x, 0, state.pos.z);
ship.heading = state.pos.h;
const refreshMods = () => { const m0 = moodMods(computeMods(state.upgrades)); m0.speed *= gearDrag(); ship.mods = threads.modAdjust(m0); state.hp = Math.min(state.hp, ship.mods.maxHp); ship.setUpgradeLook(state.upgrades); };
ship.setCustom(state.custom);
refreshMods();
ship.setTorn(state.sailsTorn);


// ---------------------------------------------------------------- DOM helpers (ui/dom.js)
document.body.appendChild(toastsEl);   // messages sit above every menu, so a quest or rumour line is never hidden behind the shop

weather.onThunder = (delay) => setTimeout(() => audio.thunder(0.9), delay * 1000);   // the long distant roll: audio.thunder keeps them from piling up
/** a bottle floats only while it has something to say (seathings.js looseBottles): the goal that asks for them, the hut's way, or a letter of R.'s */
sea.bottleSpeaks = (o) => { const c = objectives.current; return !!(c && c.id === 'bottles') || bottleDue() || (!!o.few && letterDue(regionAt(o.x, o.z, state.seed))); };
sea.onEvent = (e) => {
  const idx = stageOf(rt.dread);
  if (e.type === 'qcrate') {
    const have = questProgress(e.q, state), need = questNeed(e.q);
    chip('crate', `${have} / ${need}`);
    return;
  }
  if (e.type === 'barrel') {
    const loot = barrelLoot(mulberry32(hash2(e.o.x | 0, e.o.z | 0, state.seed)), e.o.dread);
    state.gold += loot.value;
    chip('crate', `${loot.name}  +${loot.value}`, { dark: loot.dark, ms: 4500 });
    audio.play('splash', { vol: 0.5 });
  } else if (e.type === 'bottle') {
    const cur = objectives.current, hutNote = cur && cur.id === 'bottles' ? HUT_NOTES[(state.stats.bottles - (state.story.b0 || 0)) % HUT_NOTES.length] : null;
    if (hutNote && hutNote.includes('{fate}')) { state.story.fate = state.story.fate || 3 + Math.floor(mulberry32(hash2(state.seed, 20, 20))() * 7); state.story.fateRead = true; }
    const way = hutNote ? null : bottleWord() || rLetter(regionAt(ship.pos.x, ship.pos.z, state.seed));   // R.'s letters in their own water (systems/rletters.js, T7)   // once the bottles goal is done, a bottle may carry the hut's way (systems/hutword.js, T2)
    const text = hutNote ? hutNote.replace(/\{fate\}/g, numberWord(state.story.fate)) : way || bottleNote(mulberry32(hash2(e.o.x | 0, e.o.z | 0, state.seed + 3)), stageOf(e.o.dread));
    state.notes.push({ text, dark: idx >= 2 }); state.stats.bottles++;
    written(text, idx >= 2);
    audio.play('bottle');
  }
};

// ---------------------------------------------------------------- goals, fishing
// A riddle handed over by someone. Only the tutorial riddle (reveal = true) says which island it is and marks it on the chart;
// every later riddle is just the words: working out where it points is the player's job.
function giveMap(id, from, reveal = false, quiet = false) {
  const [cx, cz] = id.split(',').map(Number), d = world.desc(cx, cz);
  if (!d || !d.puzzle) return;
  state.riddles[id] = d.puzzle.text;
  if (reveal) {
    state.rumoured[id] = state.rumoured[id] || { name: d.name, x: Math.round(d.x), z: Math.round(d.z), source: from, found: false };
    if (!quiet) chip('pin', d.name);
  } else chip('page');
}
// ---- autosave
function saveData(raw = false) {   // the voyage as the save keeps it (also copied aside on arriving at the Table: systems/endgame.js); raw: always (the Dev Studio's snapshots)
  if (!raw && ((params.get('fresh') && !session.sandbox) || session.noSave || PINNED)) return null;   // ?seed, ?x, ?z or ?time: the stored voyage is not this one
  trimState();
  return { seed: state.seed, gold: state.gold, dug: [...state.dug], discovered: state.discovered, loot: state.loot, upgrades: state.upgrades, collected: [...state.collected], notes: state.notes, board: state.board, halves: state.halves, frags: state.frags, rumoured: state.rumoured, rep: state.rep, job: state.job, serial: state.serial, sectorsSeen: state.sectorsSeen, jobHistory: state.jobHistory, buffs: state.buffs, stats: state.stats, quests: state.quests, fruit: state.fruit, harvest: state.harvest, dayN: state.dayN, greet: state.greet, charts: state.charts, hp: state.hp, ammo: state.ammo, oil: state.oil, sailsTorn: state.sailsTorn, patchKits: state.patchKits, custom: state.custom, owned: [...state.owned], riddles: state.riddles, attempts: state.attempts, catch: state.catch, fishLog: state.fishLog, fishHeard: state.fishHeard, fishAsk: state.fishAsk, hut: state.hut, passenger: state.passenger, story: state.story, crew: state.crew, cardsSeen: state.cardsSeen, haggle: state.haggle, tracked: state.tracked, life: state.life, goals: state.goals, hints: state.hints, time: state.time, windT: wind.t, pos: savePos() };
}
function saveNow() {
  const data = saveData(); if (!data) return false;
  rt.lastSave = rt.tNow;
  store.set(SAVE_KEY, data);
  return true;
}
const SS_ART = ['.........FF.........', '.........M..........', '........MSS.........', '........MSSs........', '........MSSSs.......', '........MSSSSs......', '........MSSSSSs.....', '........MSSSSSss....', '........M...........', '..HHHHHHHHHHHHHHH...', '...HhhhhhhhhhhhHH...'];
const SS_COL = { M: '#6b4a2e', S: '#f4ecd0', s: '#cbbf9a', H: '#5a3a1c', h: '#8a5a30', F: '#d24a3e' };
{ const c = $('ssCv').getContext('2d'); SS_ART.forEach((row, y) => [...row].forEach((ch, x) => { if (SS_COL[ch]) { c.fillStyle = SS_COL[ch]; c.fillRect(x, y, 1, 1); } })); }
function autosave() {   // a quest was finished or you docked: save now and show the ship
  if (!saveNow()) return;
  const el = $('saveship'); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}

// ---- quest cues (design A): QUEST COMPLETE, then NEW QUEST, the tracker flashes and the wind ring pulses
rt.trackerNewUntil = 0;
function questCue(done, next) {
  // QUEST COMPLETE shows at once; the NEW QUEST card waits until Mara has spoken and the next goal is announced (questNew)
  const el = $('qbanner'); $('qbTitle').textContent = done.title; $('qbRew').textContent = `+${done.reward} gold`;
  if (done.reward) { el.classList.remove('shownew'); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }   // no banner for a goal that pays nothing (the hut)
  setTimeout(autosave, 600); audio.play('discover', { vol: 0.5 });
  if (!next) setTimeout(() => questNew(null), 3000);
}
function questNew(next, withCard = true) {
  const el = $('qbanner');
  $('qbNext').textContent = next ? next.title : 'Sail where you like'; $('qbText').textContent = next ? goalText(next, { state, ship }) : 'The side goals in your log are always there.';
  if (withCard) { el.classList.remove('show'); el.classList.remove('shownew'); void el.offsetWidth; el.classList.add('shownew'); }
  rt.trackerNewUntil = performance.now() + 9000; const c = $('compass'); c.classList.remove('ping'); void c.offsetWidth; c.classList.add('ping');
  setTimeout(() => c.classList.remove('ping'), 8000); audio.play('discover', { vol: 0.5 });
}
// the story asks for a dead calm (seconds > 0) or for the wind to pick up again (0, and no natural calm for ten minutes)
function setCalm(s) { if (s > 0) weather.calmHold = s; else { weather.calmHold = 0; weather.noCalm = 600; } }
const objectives = new Objectives({ state, world, ship, done: (g) => { chip('check', g.title); coins(g.reward); }, giveMap, forceCalm: setCalm, quiet: () => onbQuiet(), later: () => laterOK(),
  chapterCard: (ch) => { $('qbanner').classList.remove('show'); const el = $('landho'); el.querySelector('b').textContent = `CHAPTER ${ch.n}`; el.querySelector('span').textContent = ch.title; el.querySelector('small').textContent = ch.act; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); audio.play('chapter'); },
  questCue: (done, next) => questCue(done, next), questNew: (next, withCard) => questNew(next, withCard),
  });
objectives.mate.hush = () => eventQuiet() || maraSilent();
initHuts();   // where the hut has stood (systems/hutmove.js)
objectives.mate.onBlip = (dark, guest) => audio.blip(dark, guest);   // very soft voice blips while she talks
const abyss = new Abyss({ scene, ship, world, sky, settings, state, mate: objectives.mate, toast, fade: $('fade'),
  onEnding: (from) => {   // from: 'edge' after going over the lip (systems/edge.js), else the waking at full dread
    rt.forced = null; rt.dread = 0.02; abyss.k = 0;
    ship.pos.set(0, 0, -25); ship.heading = 0; ship.speed = 0; rt.camHeading = 0; rt.yawT = 0;
    if (from !== 'edge') state.stats.awakened = (state.stats.awakened || 0) + 1;
    objectives.mate.queue.length = 0;
    const line = from === 'edge' ? edgeWokeLine() : 'Captain? Captain! You were asleep at the wheel. For how long, I... let us just go home.';
    if (line) objectives.mate.say(line);
  },
  onRise: () => {   // She Rises ends in a waking (owner, 2026-12-22): the voyage is open again, calm weather, no dread, morning off Tama
    state.story.over = null; rt.over = false; releaseLive(); state.story.peakDread = 0; state.time = 0.3;
    weather.cloud = 0; weather.rain = 0; weather.storm = 0; weather.fog = 0; weather.calmHold = 300; ship.vel = null; autosave();
  },
  onFinal: () => gameOver('rises') });
// what kind of water the ship is in, for the fish (never shown to the player)
const ZONE_LABEL = { pit: 'in the pool of the Ribcage Atoll', wreck: 'over a wreck', lagoon: 'in a ring-island lagoon', mangrove: 'by mangroves', harbour: 'by a harbour', reef: 'off a rocky edge', shallows: 'in the shallows', deep: 'in deep water', open: 'in open water', mid: 'between islands' };
function fishEnv() {
  const x = ship.pos.x, z = ship.pos.z, zones = [];
  if (rt.stillWater) return { zones: ['still'], still: true, mark: false, label: 'in the still water', hour: state.time * 24, rough: false, colour: false, region: '' };   // no sea's own (systems/deepuse.js)
  world.nearest(x, z, 400); const edge = world.lastEdge;
  const at = (types, r) => !!world.nearest(x, z, r, types);
  if (sea.wreckNear(x, z, 30)) zones.push('wreck');
  if (at(['atoll'], 30)) zones.push('lagoon');
  if (state.seed === NAMED_SEED && inRibPool(x, z)) zones.length = 0, zones.push('pit');   // the middle of the Ribcage Atoll
  if (at(['mangrove'], 30)) zones.push('mangrove');
  if (at(['harbour'], 45)) zones.push('harbour');
  if (at(['rocky', 'volcano'], 45)) zones.push('reef');
  if (edge < 40) zones.push('shallows');
  if (edge > 230) zones.push('deep'); else if (edge > 110) zones.push('open');
  if (!zones.length) zones.push('mid');
  if (zones[0] === 'pit') zones.length = 1;
  return { zones, mark: !!homeMarks.atMark(x, z), label: ZONE_LABEL[zones[0]], hour: state.time * 24, rough: weather.storm > 0.3 || weather.rain > 0.55, colour: !!threads.patchAt(x, z, 1), region: regionAt(x, z, state.seed) };
}
const fishing = new Fishing(scene, ship, {
  lost: () => chip('fish', '', { bad: true }),
  none: () => { chip('fish', '0', { bad: true }); const n = state.hints.noBite || 0; if (n < 2) { state.hints.noBite = n + 1; mara('noBite'); } },   // nothing bit (fishgrounds.js); Mara says so twice, then never again
  getCtx: () => ({ sure: !state.stats.fish || !!rt.shoalNear, bonus: Math.max(0, ship.mods.lootMul - 1) + (life.meal(state) === 'stew' ? 0.8 : 0) + (rt.workBonus || 0), dread: rt.dread, waitMul: (homeMarks.atMark(ship.pos.x, ship.pos.z) ? MARK_WAIT : 1) * (rt.shoalNear ? 0.15 : 1) * (rt.workWait || 1) }),   // a silver shoal: bites at once (seaevents.js)
  onStrike: (k) => audio.chime(k === 'miss' ? 'strike_miss' : k === 'gold' ? 'strike_gold' : 'strike'),   // the bite ring: a soft note per strike
  onStart: () => audio.play('cast'),
  onSplash: () => { audio.play('splash', { vol: 0.4 }); (rt.stillWater && stillLine() ? mara('stillLine') : 0); },
  onBite: (f) => { audio.play('bite'); rt.shake = Math.max(rt.shake, 0.15); },
  onCatch: (f) => {
    if (!f.still) f = abyss.wrongCatch(f);
    if (f.value && threads.fishBonus() > 1) f = { ...f, value: Math.round(f.value * threads.fishBonus()) };
    if (!f.dark && state.hut && state.hut.rolls.length && LM.bell && Math.hypot(ship.pos.x - LM.bell.x, ship.pos.z - LM.bell.z) < 160 && Math.random() < 0.25 && chestAdd('clapper', regionAt(ship.pos.x, ship.pos.z, state.seed))) { audio.play('catch'); return; }   // the sea chest: the line comes up with a clapper
    state.catch.push(f); state.stats.fish++; audio.play('catch');
    const l = state.fishLog[f.id] || (state.fishLog[f.id] = { count: 0, best: 0 });
    l.count++; l.best = Math.max(l.best, f.kg);
    if (!f.still) l.at = { x: Math.round(ship.pos.x), z: Math.round(ship.pos.z) };   // where to look for another (logbook.js)
    if (f.zone && !f.dark) { l.where = l.where || {}; l.where[f.zone] = (l.where[f.zone] || 0) + 1; const h = f.hour; l.when = l.when || {}; const per = h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'night'; l.when[per] = (l.when[per] || 0) + 1; }
    if (f.bright) {   // the Colour: huge, bright, tasteless, and the crew go a little quiet
      const c = threads.c; if (c) c.fish++;
      (chip('fish', `${f.kg} kg`), mara('brightFish')); return;
    }
    // once: a catch that somebody else hooked first (at night, from the second fish on; by the sixth fish at the latest)
    const hooked = !state.story.hook && !f.dark && ((tod.night > 0.5 && state.stats.fish >= 2) || state.stats.fish >= 6);
    if (hooked) { state.story.hook = 'aboard'; f.hooked = true; markSeen(state, 'CL-H2-hook'); }
    (chip('fish', `${f.name}, ${f.kg} kg${l.count === 1 ? ' *' : ''}`, { dark: f.dark, ms: 3600 }), hooked ? mara('oldHook') : 0);
    if (f.dark) objectives.remark('darkfish', rt.dread);
  },
});

// ---------------------------------------------------------------- the dark hut (storyline minigame)
rt.glitchT = 0, rt.preGlitch = 0;
const hut = new Hut({ state,
  onWin: () => {},   // a natural twenty says nothing more (E5, owner 2026-11-18: the line was cut)
  onFail: () => { landThrow(state, ship.pos); rt.preGlitch = rt.dread; rt.glitchT = 0.75; hutEl.classList.add('glitching'); rt.shake = 0.4; },
  onOver: (n) => throwOver(n), spent: () => spent(),
  onClose: () => closeModal() });
// ---- the week: market day everywhere on Wednesdays, lantern night on Saturdays, and each harbour its own festival day
const lifeOn = () => isOpen(state, 'tab', 'tavern');   // harbour life opens with the tavern (chapter III)
/** the clock's sign, like a weather symbol: the weather first, then the light (owner 2026-11-18) */
function skySign() {
  const w = weather, night = tod.sunElev <= 0, hr = parseInt(tod.clock, 10);
  if (w.storm > 0.4) return 'storm';
  if (w.rain > 0.3) return 'rain';
  if (w.fog > 0.4) return 'fog';
  if (w.cloud > 0.55) return night ? 'cloudn' : 'cloud';
  if (tod.sunElev > -0.08 && tod.sunElev < 0.16) return hr < 12 ? 'dawn' : 'dusk';
  return night ? 'moon' : 'sun';
}
function dayLine(d) { const ev = isFestival(d) ? 'festival day' : isMarketDay() ? 'market day' : isLanternNight() ? 'lantern night' : ''; return WEEK[weekday()] + (ev ? ` · ${ev}` : '') + forecastLine(); }
// the Crown's almanac (clue CL-C2-a, "Small numbers beside the black days"; built 2026-11-28, the story review found it granted nothing):
// once it is known, every harbour's day line says how many nights until the sea next draws back (systems/calendar.js lowWater)
function forecastLine() {
  if (!isKnown(state, 'forecast')) return '';
  for (let k = 0; k < 20; k++) { const p = phaseAt((state.dayN || 0) + k + 0.95), dd = Math.min(p, Math.abs(p - 0.5), 1 - p) * 29.53; if (dd <= 1.1) return k === 0 ? ' · the sea draws back tonight' : ` · the sea draws back in ${k} ${k === 1 ? 'night' : 'nights'}`; }
  return '';
}
// a harbour grows with your trade there: more boats, then a busier quay, then flags over the pier
function noonBells() {   // villages that keep the bells ring them at noon; you hear them if you are near
  wonders.noon(ship);   // far out, something answers once (wonders/answer.js)
  for (const isl of world.islands.values()) {
    const d = isl.desc; if (d.custom !== 'bells') continue;
    const dist = Math.hypot(d.x - ship.pos.x, d.z - ship.pos.z), vol = dist < 260 ? clamp(1 - dist / 280, 0.15, 0.8) : 0;
    if (d.id === '0,-1' && !bellsStopped()) ringNoon(isl, 1, vol);   // Tama: its bell swings and sounds with the band's bell, one stroke as before (systems/noonbell.js)
    else if (vol) audio.play('villagebell', { vol });   // other bell villages: not decided by the owner, so their cue stays unlisted (silent)
  }
}
function weekMorning() {   // Mara mentions the day the first couple of times, then never again
  const k = isMarketDay() ? 'market' : isLanternNight() ? 'lanterns' : null; if (!k || !laterOK() || objectives.pending || eventQuiet() || rt.dread > 0.45) return;   // past the light water she stops mentioning it (L-34)   // Mara only talks about the quest in hand until the tutorial is well under way
  const n = state.hints['week:' + k] || 0; if (n >= 2) return; state.hints['week:' + k] = n + 1;
  objectives.mate.say(k === 'market' ? 'Market day, Captain! Every harbour pays a bit more for what we bring in.' : 'Lantern night tonight. They set little lights on the water. I always want to follow one.');
}
function growthOf(id) { const r = state.rep[id]; if (!r) return 0; const sc = (r.deliveries || 0) * 2 + (r.visits || 0); return sc >= 20 ? 3 : sc >= 10 ? 2 : sc >= 4 ? 1 : 0; }
// her last throw colours that day and the next: a kinder sea after a good one, a thicker one after a bad one
function lastThrow() { const h = state.hut, r = h && h.rolls[h.rolls.length - 1]; return r && state.dayN - r.day <= 1 ? r.n : 0; }
function dreamShift() { const n = lastThrow(); if (LANDING && n && n < 10) return 0;   // ?landing: a low throw lands on one harbour instead (systems/landing.js)
  const v = !n || n === 10 ? 0 : n === 20 ? -0.3 : n > 10 ? -0.18 : n === 1 ? 0.15 : 0.1; return v > 0 && isKnown(state, 'lamp') ? v * 0.5 : v; }   // the Kestrel's lamp keeps half the dark back   // bad throws only shade home a little; the real dark comes late
function dreamCost(id) { const n = lastThrow(); if (LANDING) return landedAt(state, id) ? 1.15 : n >= 17 ? 0.9 : 1; return n && n < 10 ? 1.15 : n >= 17 ? 0.9 : 1; }   // harbours feel it in their prices
function costMul() {   // today's prices here: the dream, plus a harbour you insulted with a natural 1
  const id = rt.harbourIsl && rt.harbourIsl.desc.id, hg = state.haggle;
  return tone().price * dreamCost(id) * (hg && hg.id === id && hg.day === state.dayN && hg.n === 1 ? 1.1 : 1) * (rt.harbourIsl ? feelOf(rt.harbourIsl.desc).buy : 1);   // a dying harbour charges more, a thriving one less (systems/harbours.js)
}
const MARA_THROW = {
  low: 'Captain... is the water thicker? It looks thicker.', ten: 'Nothing happened. Why does that feel like something happened?',
  high: 'Is it me, or is the sea in a good mood all of a sudden?', twenty: 'Did you hear that? Like the whole sea sighed. In a nice way. I think.',
};
function hutLeft() {
  const h = state.hut;
  if (!h) return;
  if (h.rolls.length && !state.story.demoEnd) state.story.demoEnd = 'pending';   // the demo ends at the next harbour, when someone speaks of the throw
  if (h.visits === 1) objectives.mate.say('I did not like that, Captain. She never blinked. Not once.', true);
  const last = h.rolls[h.rolls.length - 1];
  if (last && h.rolls.length === 1 && !state.story.throwTold) {   // the first throw: Mara notices, and if a bottle called the number, she noticed that too
    state.story.throwTold = true; const n = last.n;
    if (state.story.fateRead && n === state.story.fate && n !== 1) objectives.mate.say(`Captain. The bottle. It said ${numberWord(n)}. How did it know it would be ${numberWord(n)}?`, true);
   
    else objectives.mate.say(MARA_THROW[n === 20 ? 'twenty' : n > 10 ? 'high' : n === 10 ? 'ten' : 'low'], n < 10);
  }
  else if (h.fails === 3 && !h.toldThree) { h.toldThree = true; objectives.mate.say('Three times now. Captain... what is she writing down?', true); }
}

// ---------------------------------------------------------------- modal state (pause / chart / harbour)
rt.modal = null; // null | 'pause' | 'chart' | 'harbour' | 'ship'
rt.logTab = 'map';
rt.tradeShip = null;
const yardEl = $('yardmodal'), hutEl = $('hutmodal'), cardEl = $('card'), pigEl = $('pig'), caveEl = $('cave');
rt.harbourIsl = null;
const keys = new Set();
// ---- a quiet start: the HUD and Mara's explanations arrive one at a time, each when the player has done the last thing.
// (Finished tutorials, old saves and test runs show everything at once.)
const ONB_KEYS = { clock: 'clock', place: 'placeline', wind: 'compass', sail: 'sailbar', hull: 'combatbox' };
const onbAll = () => params.get('nomate') || state.story.onbAll || (state.goals.started && goalReached(state, 'upgrade'));
const onbQuiet = () => !onbAll() && !goalReached(state, 'dig');   // no discovery toasts or "land ho" while the first goals are going
function onbShow(k) {
  const s = state.story.onb || (state.story.onb = {}); if (s[k]) return; s[k] = 1;
  const el = $(ONB_KEYS[k]); if (!el) return;
  el.classList.remove('onb-off'); el.classList.remove('onb-pop'); void el.offsetWidth; el.classList.add('onb-pop');
  setTimeout(() => el.classList.remove('onb-pop'), 3000);
  if (METER_NAMES[k]) nameMeter(el, METER_NAMES[k]);
}
// each gauge says its name once, beside itself, the first time it appears (and on hover afterwards: the title)
const METER_NAMES = { sail: 'Sails', wind: 'Wind', hull: 'Hull' };
function nameMeter(el, text) {
  if (!el) return;
  const tag = document.createElement('div'); tag.className = 'metername'; tag.textContent = text; el.appendChild(tag);
  setTimeout(() => tag.remove(), 7000);
}
function nameOnce(key, el, text) { const s = state.story.named || (state.story.named = {}); if (s[key]) return; s[key] = 1; nameMeter(el, text); }
const laterOK = () => !!params.get('nomate') || goalReached(state, 'tavern');   // Mara's chatter, dolphins, sightings, pets and the optional goals wait until the tavern chapter: before that she only talks about the quest in hand
rt.onbT0 = null, rt.onbStepT = 0, rt.onbNudged = false;
function onbTick() {
  if (!rt.started) return;
  const s = state.story.onb || (state.story.onb = {});
  if (onbAll()) { if (rt.helpMode === 'start') { rt.helpMode = 'legacy'; helpEl.innerHTML = helpText(false); } state.story.onbAll = true; for (const [k, id] of Object.entries(ONB_KEYS)) { const el = $(id); if (el) el.classList.remove('onb-off'); } return; }
  if (rt.onbT0 === null) { for (const [k, id] of Object.entries(ONB_KEYS)) if (!s[k]) $(id).classList.add('onb-off'); }
  const gi = state.goals.i, intro = MAIN_GOALS[0].intro, step = state.story.onbStep || 0;
  if (rt.onbT0 === null) rt.onbT0 = rt.tNow;
  // step 0: Mara has introduced herself; if the sails stay furled a while she says so once, kindly
  if (step === 0 && !rt.onbNudged && rt.tNow - rt.onbT0 > 14 && ship.trim < 0.12 && !objectives.mate.busy) { rt.onbNudged = true; objectives.say('Whenever you are ready, Captain, W lets the sails out.'); }
  // step 0 -> 1: the first time the sails go out (after she has had time to speak), she says what A and D do and the gauge appears
  if (step === 0 && ship.trim > 0.12 && rt.tNow - rt.onbT0 > 6) { { const m = objectives.mate, nudge = (q) => q && q.text.startsWith('Whenever you are ready'); m.queue = m.queue.filter((q) => !nudge(q)); if (nudge(m.cur)) { m.skip(); m.skip(); } }   // the sails are out: she does not ask for them any more
    state.story.onbStep = 1; rt.onbStepT = rt.tNow; onbShow('sail'); objectives.say(intro[1]); setHelp('A / D   steer'); }
  // step 1 -> 2: once she has really turned or sailed a little, and a good while later, the wind ring is explained
  else if (step === 1 && (Math.abs(ship.rudder) > 0.3 || state.stats.dist > 25) && rt.tNow - rt.onbStepT > 10) { state.story.onbStep = 2; onbShow('wind'); objectives.say(intro[2]); setHelp(''); }
  // every other piece arrives with the thing it belongs to
  if (gi >= 1) { onbShow('place'); onbShow('sail'); onbShow('wind'); if (!state.story.onbStep || state.story.onbStep < 2) { state.story.onbStep = 2; setHelp(''); } }
  if (gi >= 2) onbShow('clock');
  if (state.hp < ship.mods.maxHp || unlocked(state, 'cannons')) onbShow('hull');
}
rt.helpMode = 'start';
function setHelp(t) { helpEl.innerHTML = t ? `<span>${t}</span>` : ''; helpEl.style.opacity = t ? '1' : '0'; rt.helpMode = t ? 'tip' : 'off'; }
rt.started = false;

function openModal(name) {
  if (!rt.started) return;
  closeModal(true);
  rt.modal = name;
  keys.clear();
  fishing.suspend(); digGame.suspend();   // a menu never ends a line, a dig or a timed action: they wait under it (G-01)
  ({ pause: pauseEl, chart: chartEl, harbour: harbourEl, ship: shipEl, yard: yardEl, hut: hutEl, card: cardEl, pig: pigEl, cave: caveEl, local: localGames.el, dive: diveElement(), ownyard: ownYardEl() })[name].classList.add('open');
  if (name === 'pause') { showPauseMain(); }
  if (name === 'harbour') rt.openLetter = null;
  if (name === 'chart') { abyss.onMapOpen(ship);
    // the first look at the chart after the hut has appeared on it: the chart opens on the hut, so Mara's question has something to point at
    const hd = world.hutDesc;
    if (hd && state.story.hutKnown && state.story.hutNod && !state.story.hutFramed && !spent()) { state.story.hutFramed = true; rt.logTab = 'map'; logbook.frame(hd.x, hd.z); }
    logbook.open(rt.logTab);
    hutNod(1800); }
  if (name === 'harbour') renderHarbour();
  document.body.classList.toggle('ashore', name === 'harbour' || name === 'yard');
  if (name === 'ship') renderShipTrade();
  if (name === 'ownyard') renderOwnYard();
  if (name === 'yard') { rt.yardTry = { ...state.custom }; rt.yardTab = 'hull'; rt.yardIdle = 0; renderYard(); }
  if (name === 'hut') hut.open();
  audio.play(name === 'pause' ? 'pause' : 'ui');
  if (name === 'chart') { const w = document.getElementById('logWarn'); w.textContent = lineFor('log'); w.className = `warn w${level()}`; }
  if (name === 'hut') warnBetween('hut', [...hutEl.querySelectorAll('button')].filter((b) => b.style.display !== 'none'), state.dayN);
  audio.setPaused(name === 'pause');
}
function closeModal(silent = false) {
  rt.hbPaper = false; rt.tableCard = false; rt.cardAshore = false;
  if (!rt.modal) return;
  document.body.classList.remove('ashore');
  pauseEl.classList.remove('open'); chartEl.classList.remove('open'); harbourEl.classList.remove('open'); shipEl.classList.remove('open'); yardEl.classList.remove('open'); hutEl.classList.remove('open'); cardEl.classList.remove('open'); pigEl.classList.remove('open'); caveEl.classList.remove('open'); if (diveElement()) diveElement().classList.remove('open'); ownYardEl().classList.remove('open'); if (rt.modal === 'dive') diveClosed(); if (rt.modal === 'local') localGames.finish();
  if (rt.modal === 'pause') audio.setPaused(false);
  if (rt.modal === 'hut') hutLeft();
  if (rt.modal === 'card') sighting.dismiss();
  if (rt.modal === 'cave') { rt.caveRun = null; caveScene.stop(); }
  if (rt.modal === 'yard') { ship.setCustom(state.custom); rt.yardTry = null; }   // anything only tried on is put back
  rt.modal = null; rt.harbourIsl = null;
  fishing.resume(); digGame.resume();
  if (!silent) rt.lastTs = performance.now();
}

// ---------------------------------------------------------------- input
const touch = { L: false, R: false, U: false, D: false };
initTitle1();   // (ui/title.js)

initPause1();   // (ui/pause.js)
initTitle2();   // (ui/title.js)
rt.forced = params.has('dread') ? clamp(parseFloat(params.get('dread')), 0, 1) : null;   // ?dread is a test flag

window.addEventListener('pointerdown', () => skipIntro());
window.addEventListener('keydown', (e) => {
  if (rt.introT >= 0) { skipIntro(); return; }
  if (e.target && e.target.closest && e.target.closest('#mixer, #studio') && e.code !== 'F8' && e.code !== 'F9') return;   // arrow keys on a mixer slider move the slider, not the ship
  if (!rt.started && $('thPanel').classList.contains('open')) return;
  if (!rt.started) { if (rt.titleScene) titleKey(e); else begin(); return; }
  if (rt.endLock) { e.preventDefault(); return; }   // a played ending holds the view: no key acts (systems/endscenes.js; the hum answers on its own listener)
  if (rt.modal === 'card' && rt.tableCard) { e.preventDefault(); return; }   // at the Table no key acts, not E, not Esc, not a number: only the options, by hand (owner, 2026-11-19: an accident must not end a run)
  if (e.code === 'Escape' || e.code === 'KeyP') {
    e.preventDefault();
    if (rt.modal === 'pause') { if (rt.pausePanel !== 'main') pauseBack(); else closeModal(); }
    else if (rt.modal === 'harbour' && e.code === 'Escape' && placeBack()) return;   // out of a place first (ui/harbourplaces.js)
    else if (rt.modal) closeModal(); else openModal('pause');
    return;
  }
  if (rt.modal === 'pause') {
    const btns = [...pauseEl.querySelectorAll('button')].filter((b) => b.offsetParent);
    const i = btns.indexOf(document.activeElement);
    if (e.code === 'ArrowDown') { btns[(i + 1) % btns.length].focus(); e.preventDefault(); }
    if (e.code === 'ArrowUp') { btns[(i - 1 + btns.length) % btns.length].focus(); e.preventDefault(); }
    return;
  }
  if (rt.modal === 'dive') return;   // the bell's own screen reads its keys (systems/gearplay.js)
  if (rt.modal === 'cave') {
    if ($('roll').classList.contains('open')) return;
    if (rt.cardBusy === 'done' && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); $('caveDone').click(); return; }
    const n = parseInt(e.key, 10); if (!rt.cardBusy && n >= 1) { const b = $('caveChoices').querySelectorAll('button')[n - 1]; if (b) b.click(); }
    return;
  }
  if (rt.modal === 'card') {
    if ($('roll').classList.contains('open')) return;
    if (rt.cardBusy === 'done' && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) { $('cardDone').click(); return; }
    const n = parseInt(e.key, 10); if (!rt.cardBusy && n >= 1) { const b = cardEl.querySelectorAll('#cardChoices button')[n - 1]; if (b) b.click(); }
    return;
  }
  if (rt.modal === 'pig') {
    if (e.code === 'Space') { e.preventDefault(); pig.roll(); }
    if (e.code === 'KeyH') pig.hold();
    if (e.code === 'KeyE') $('pigLeave').click();
    return;
  }
  if (rt.modal === 'local') { e.preventDefault(); localGames.key(e.code); return; }
  if (rt.modal === 'hut') {
    if (e.code === 'Space') { e.preventDefault(); hut.roll(); }
    if (e.code === 'KeyE') closeModal();
    return;
  }
  if (rt.modal === 'ship') {
    if (e.code === 'KeyE') { if (!rt.shForced || $('shClose').style.display !== 'none') $('shClose').click(); return; }   // the same as the button (a pay-only hail: refusing it)
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 3) { const b = shipEl.querySelectorAll('#shList button')[n - 1]; if (b && !b.disabled) b.click(); }
    return;
  }
  if (rt.modal === 'chart') {
    if (e.code === 'ArrowRight') logbook.step(1);
    else if (e.code === 'ArrowLeft') logbook.step(-1);
    else if (e.code === 'ArrowDown' || e.code === 'PageDown') logbook.turn(1);
    else if (e.code === 'ArrowUp' || e.code === 'PageUp') logbook.turn(-1);
    else if (/^Digit[1-4]$/.test(e.code)) logbook.tabByIndex(parseInt(e.code.slice(5), 10) - 1);
    else if (e.code === 'KeyM') closeModal();
    else if (e.code === 'KeyJ') { if (logbook.tab === 'orders') closeModal(); else logbook.open('orders'); }
    rt.logTab = logbook.tab;
    return;
  }
  if (rt.modal === 'harbour') {
    if (placesKey(e)) return;
    const order = ['board', 'market', 'tavern', 'wright'];
    if (e.code === 'KeyE') { closeModal(); return; }
    if (e.code === 'KeyM') { closeModal(); openModal('chart'); return; }   // Mara says "open your log with M" right after you take a letter here
    const n = parseInt(e.key, 10);
    const open = order.filter((t) => isOpen(state, 'tab', t) && (!rt.harbourIsl || havenOpen(rt.harbourIsl.desc, t))), go = (t) => { rt.hbTab = t; (state.story.uiSeen || (state.story.uiSeen = {}))[t] = true; renderHarbour(); };
    if (n >= 1 && n <= 4 && open.includes(order[n - 1])) go(order[n - 1]);
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') go(open[(open.indexOf(rt.hbTab) + (e.code === 'ArrowRight' ? 1 : open.length - 1)) % open.length]);
    return;
  }
  if (e.code === 'KeyM') { rt.logTab = state.story.tabMark || 'map'; openModal('chart'); return; }   // the tab Mara sent you to, if she did
  if (e.code === 'KeyL') { toggleLamp(); return; }
  if (e.code === 'KeyJ') { rt.logTab = 'orders'; openModal('chart'); return; }
  if (rt.modal) return;
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) { if (MOVE_CODES.has(e.code) && !digGame.active) keys.add(e.code); return; }   // a key held through a menu steers again (G-12); actions never repeat
  if (digGame.active) {   // probing the shore: the arrows / WASD move over the beach, not the ship
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[e.code];
    if (mv) { digGame.move(...mv); e.preventDefault(); return; }
  }
  keys.add(e.code);
  if (e.code === 'Space' && digGame.active) { digGame.press(); return; }
  if (e.code === 'Space') { if (fishing.active) { rt.fishLast = rt.tNow; fishing.hold = true; fishing.press(true); } else if (objectives.mate.cur && !(unlocked(state, 'cannons') && traffic.ships.some((x) => x.hostile && x.engaged && !x.sinking))) objectives.mate.skip(); else if (unlocked(state, 'cannons') && rt.tNow - (rt.fishLast ?? -9) > 1.5) fireCannons(); }   // in a raider fight Space only fires, never skips Mara (G-07); the strike's Space does not fire the cannons a moment later   // Space (or Enter) moves Mara's text on
  if (e.code === 'KeyC' && unlocked(state, 'fish')) { if (rt.lampOut && !fishing.active) { nope('lamp', '0'); return; } fishing.press(); }
  if (e.code === 'KeyY' && !abyss.maraHint()) objectives.askHint(rt.dread);
  if (e.code === 'Enter' || e.code === 'NumpadEnter') objectives.mate.skip();
  if (e.code === 'KeyE') { if (digGame.active) { digGame.press(); rt.eDown = rt.tNow; } else if (!glassE()) tryInteract(); }   // with the glass up, E takes a bearing (systems/seacraft.js)   // held on the beach: the crew packs up (G-10)
  if (e.code === 'KeyH') $('hud').classList.toggle('hidden');
  if (e.code === 'F1') { e.preventDefault(); rt.helpMode = rt.helpMode === 'full' ? 'off' : 'full'; helpEl.innerHTML = helpText(true); helpEl.style.opacity = rt.helpMode === 'full' ? '1' : '0'; }
  if (e.code === 'KeyB' && !rt.modal && rt.started && unlocked(state, 'cannons')) { state.story.shot = state.story.shot === 'chain' ? 'round' : 'chain'; chip(state.story.shot === 'chain' ? 'chain' : 'ball', state.story.shot === 'chain' ? state.story.chain || 0 : state.ammo); audio.play('ui', { vol: 0.3 }); }   // two kinds of shot (combat.js)
  if (e.code === 'KeyG' && !rt.modal && rt.started && unlocked(state, 'oars')) { ship.setOars(!ship.rowing, weather.storm); if (ship.rowing) objectives.remark('oars', rt.dread); }
  if (e.code === 'KeyQ' && !rt.modal) { settings.tracker = settings.tracker === false; store.set(SETTINGS_KEY, settings); }
  if (e.code === 'KeyT' && !rt.modal) followNext();   // the tracker follows the next order (ui/hud.js)
  if (!DEV) return;   // test keys only with ?dev=1
  if (e.code === 'F8') { e.preventDefault(); mixer.toggle(); }
  if (e.code === 'F9') { e.preventDefault(); studio.toggle(); }
  if (e.code === 'Backquote') debugEl.style.display = debugEl.style.display === 'block' ? 'none' : 'block';
  if (e.code === 'Digit0') { rt.forced = null; abyss.stopTest(); }
  if (/^Digit[1-4]$/.test(e.code)) devTime([6.5, 12, 19.2, 0][parseInt(e.code.slice(5), 10) - 1]);   // dawn, noon, dusk, night
  if (e.code === 'Comma' && rt.started) devQuest(state.goals.i - 1);
  if (e.code === 'Period' && rt.started) devQuest(state.goals.i + 1);
  if (e.code === 'BracketRight') state.time = (state.time + 1 / 24) % 1;
  if (e.code === 'BracketLeft') state.time = (state.time - 1 / 24 + 1) % 1;
  if (e.code === 'F6') {   // weather: auto -> clear -> light rain -> storm -> auto
    e.preventDefault();
    const W = [['Clear', { cloud: 0, rain: 0, storm: 0, fog: 0 }], ['Light rain', { cloud: 0.7, rain: 0.5, storm: 0, fog: 0 }], ['Storm', { cloud: 1, rain: 1, storm: 0.9, fog: 0 }], ['Auto', null]];
    rt.devWeather = (rt.devWeather + 1) % W.length; weather.force = W[rt.devWeather][1]; toast(`Weather: ${W[rt.devWeather][0]}`, false, 2500);
  }
  if (e.code === 'F7' && rt.started) {   // finish the current main quest (the stage-1 music adds an instrument)
    e.preventDefault();
    if (objectives.current) { logbook.d.skipGoal(); toast(`Quests done: ${state.goals.i} (stage-1 instruments: ${Math.min(6, state.goals.i ? state.goals.i + 1 : 0)})`, false, 3500); }
  }
});
rt.devWeather = 3;   // F6 cycles the forced weather
// ---- dev bar (dev build only): set the hour and jump to any main quest, back and forth
function devTime(h) { state.time = (((h / 24) % 1) + 1) % 1; devBarRender(); }
function devQuest(target) {
  const n = MAIN_GOALS.length; target = Math.max(0, Math.min(n, target));
  const idx = (id) => MAIN_GOALS.findIndex((g) => g.id === id), st = state.story;
  state.goals.started = true; st.onbAll = true;
  if (target > state.goals.i) { while (state.goals.i < target && objectives.current) logbook.d.skipGoal(); }   // forward: each quest's own effects
  else if (target < state.goals.i) {   // back: rewind the story flags that later quests set
    state.goals.i = target;
    st.huts = THROWS.filter((k) => idx(k) < target).length; st.hutAt = Math.min(3, st.huts); st.homeAt = null; st.tama = homesReached(state); st.paperHome = null; if (target <= idx('table')) delete st.last;
    if (target <= idx('gossip') || THROWS.some((k) => idx(k) >= target)) { st.hutKnown = false; st.hutMusicDone = false; st.hutEntered = false; st.hutNod = null; st.hutFramed = false; }
    if (target <= idx('perrin')) { st.perrinNote = false; st.letterP2 = undefined; st.noteLine = undefined; st.check = undefined; }
    if (target <= idx('dig')) { state.dug.delete('1,-1'); const t = world.islands.get('1,-1'); if (t) t.setDug(false); }
    if (target <= idx('harbour')) { st.letterP1 = undefined; st.riddleLine = undefined; }
    if (target === idx('dig') && !st.letterP1) st.letterP1 = 'wait';
  }
  objectives.pending = objectives.current; objectives.gap = 0.3; objectives.newCh = false;   // Mara announces the quest you jumped to
  const g = objectives.current; if (g && g.onStart) g.onStart({ state, forceCalm: setCalm });
  toast(`Quest: ${g ? g.title : 'all done'}`, false, 2500); devBarRender();
}
rt.devBar = null;
function devBarRender() {
  if (!rt.devBar) return;
  const g = objectives.current, h = state.time * 24, hh = String(Math.floor(h)).padStart(2, '0'), mm = String(Math.floor((h % 1) * 60)).padStart(2, '0');
  rt.devBar.querySelector('select').value = String(state.goals.i);
  rt.devBar.querySelector('.dvq').textContent = g ? `${state.goals.i + 1}/${MAIN_GOALS.length}` : 'done';
  rt.devBar.querySelector('.dvt').textContent = `${hh}:${mm}`;
  const sl = rt.devBar.querySelector('#dvDread'), STG = ['Fair', 'Grey', 'Wrong', 'Deep', 'Abyss'];
  if (document.activeElement !== sl) sl.value = String(rt.dread);
  rt.devBar.querySelector('.dvd').textContent = `${rt.dread.toFixed(2)} ${STG[stageOf(rt.dread)]}${rt.forced === null ? ' (auto)' : ''}`;
}
if (DEV) {
  rt.devBar = document.createElement('div'); rt.devBar.id = 'devbar';
  rt.devBar.innerHTML = `<button data-q="-1" title="previous quest (,)">&lt;</button><select title="jump to a quest">${MAIN_GOALS.map((g, i) => `<option value="${i}">${i + 1}. ${g.title}</option>`).join('')}<option value="${MAIN_GOALS.length}">(all done)</option></select><button data-q="1" title="next quest (.)">&gt;</button><span class="dvq"></span>
    <span class="dvsep"></span><button data-h="6.5" title="1">Dawn</button><button data-h="12" title="2">Noon</button><button data-h="19.2" title="3">Dusk</button><button data-h="0" title="4">Night</button><span class="dvt"></span>
    <span class="dvsep"></span><label for="dvDread">Dread</label><input id="dvDread" type="range" min="0" max="1" step="0.01" value="0"><button data-auto="1" title="dread follows the distance from Tama again (0)">auto</button><span class="dvd"></span>`;
  rt.devBar.insertAdjacentHTML('afterbegin', '<button class="dvmin" title="fold the dev panels away (F4)">&minus;</button>');
  const devFold = (on) => { document.body.classList.toggle('devmin', on); try { localStorage.setItem('hoist-devmin', on ? '1' : ''); } catch (e) { /* private window */ } rt.devBar.querySelector('.dvmin').innerHTML = on ? 'DEV' : '&minus;'; };
  rt.devFold = devFold;
  document.body.appendChild(rt.devBar);
  try { if (localStorage.getItem('hoist-devmin')) setTimeout(() => devFold(true), 0); } catch (e) { /* private window */ }
  window.addEventListener('keydown', (e) => { if (e.code === 'F4' && !e.repeat) { devFold(!document.body.classList.contains('devmin')); e.preventDefault(); } });
  rt.devBar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('dvmin')) { rt.devFold(!document.body.classList.contains('devmin')); b.blur(); return; } if (b.dataset.auto) { rt.forced = null; abyss.stopTest(); } else if (b.dataset.q) devQuest(state.goals.i + +b.dataset.q); else devTime(+b.dataset.h); b.blur(); devBarRender(); });
  rt.devBar.querySelector('#dvDread').addEventListener('input', (e) => { rt.forced = +e.target.value; devBarRender(); });   // the music and the world follow (eased, like sailing there)
  rt.devBar.querySelector('#dvDread').addEventListener('change', (e) => e.target.blur());
  rt.devBar.querySelector('select').addEventListener('change', (e) => { devQuest(+e.target.value); e.target.blur(); });
  setInterval(devBarRender, 500);
}
window.addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'Space' || e.code === 'KeyC') fishing.hold = false; });
window.addEventListener('blur', () => { if (rt.started && !rt.modal && !params.get('shot') && !(studio && studio.popped)) openModal('pause'); });   // the studio window may take focus: keep playing
titleEl.addEventListener('pointerdown', () => { if (!rt.titleScene) begin(); });   // with the live title, only Set sail starts
initCamera1();   // (ui/camera.js)

for (const [id, k] of [['tL', 'L'], ['tR', 'R'], ['tU', 'U'], ['tD', 'D']]) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => { begin(); touch[k] = true; e.preventDefault(); });
  const up = () => { touch[k] = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up); el.addEventListener('pointercancel', up);
}
$('tE').addEventListener('pointerdown', (e) => { begin(); if (rt.modal === 'harbour') closeModal(); else if (digGame.active) digGame.press(); else tryInteract(); e.preventDefault(); });
$('tC').addEventListener('pointerdown', (e) => { begin(); if (fishing.active) { fishing.hold = true; fishing.press(true); } else fishing.press(); e.preventDefault(); });
$('tC').addEventListener('pointerup', () => { fishing.hold = false; });
$('tX').addEventListener('pointerdown', (e) => { begin(); fireCannons(); e.preventDefault(); });
// the phone's extra buttons: the log and chart (M), the oars (G), the shot (B): the same as the keys
for (const [id, code] of [['tM', 'KeyM'], ['tG', 'KeyG'], ['tB', 'KeyB']]) $(id).addEventListener('pointerdown', (e) => { begin(); window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code.slice(3).toLowerCase() })); window.dispatchEvent(new KeyboardEvent('keyup', { code })); e.preventDefault(); });
if (window.__MOBILE || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) document.body.classList.add('mobile');   // the phone build, or any touch screen
$('tP').addEventListener('pointerdown', (e) => { begin(); if (rt.modal) closeModal(); else openModal('pause'); e.preventDefault(); });

initPause2();   // (ui/pause.js)

initHarbour();   // (ui/harbour.js)
initDive();   // the diving bell's screen (systems/gearplay.js)

initHud();   // (ui/hud.js)

// ---------------------------------------------------------------- game state
/** the dread the captain feels: by distance, but never reset by turning back (peak hysteresis), and a little more at night from the Trade Belt on */
function felt() {
  const dist = dreadAtDistance(Math.hypot(ship.pos.x, ship.pos.z));
  const st = state.story; if (dist > (st.peakDread || 0)) st.peakDread = dist;
  const nightK = strataIndex(Math.hypot(ship.pos.x, ship.pos.z)) >= 2 ? 0.05 * clamp(tod.night, 0, 1) : 0;
  const r = Math.hypot(ship.pos.x, ship.pos.z), atSea = smoothstep(HOME_R, HOME_OUT, r);   // the floor holds at sea and lets go in Home Sound: back at Tama it is home again (owner, 2026-11-23: stage 1 never came back)
  return dist + (dreadWithPeak(dist, st.peakDread) - dist) * atSea + nightK + namedDread(ship.pos.x, ship.pos.z);   // (a little more near the Corpse Light)
}
rt.dread = rt.forced !== null ? rt.forced : dreadAtDistance(Math.hypot(ship.pos.x, ship.pos.z));
rt.dark = rt.dread > DARK_THRESHOLD;
rt.dig = null;     // { isl, t }
rt.digFix = 0, rt.digFixWhy = '';   // after a failed probe: the sand is draining, or the crew fetches the spare shovel, until this time
const digGame = new DigGame({ sound: (k) => { if (k === 'rock') { rt.shake = Math.max(rt.shake, 0.12); audio.chime('stone'); } else if (k === 'found') audio.chime('find'); else audio.play('dig', { vol: 0.35, rate: 1.15 }); } });
rt.tNow = 0;
rt.curSector = null;
const sighted = new Set();
rt.lastSighting = 0;
// ---- lighthouse tidbits: pass close to a lighthouse for the first time and the keeper calls something across the water.
// Three kinds: about the tower itself (one set per design), where the nearest harbours lie, and what the week holds.
rt.lhT = 0;
const LH_LINES = {
  classic: ['Red and white, so the gulls can find it. And so can I on foggy mornings.', 'Two hundred and twelve steps. I count them every night, for company.', 'Built forty years before the village. The village grew up round her, like ivy.'],
  slim: ['Narrow as a fishing rod. She sways a hand\'s breadth in a gale. I find it restful.', 'The lamp is tiny and the lens is huge. Somebody was very proud of that lens.', 'Only one person fits on the stairs at a time. I have never had to give way.'],
  brick: ['Every brick came by boat. Every single one. Do not ask me how many.', 'The bricks are warm in the evening. The cat knows. The cat lives here now.', 'Mortar from shell and lime. In the right light she looks like a very tall sunset.'],
  iron: ['Cast in pieces and bolted together on the beach. She hums when the wind is from the east.', 'Iron rusts, they said. I paint her every spring and she thanks me by rusting.', 'On a cold night she rings a little when the tide turns. Do not worry. That is just her.'],
  squat: ['Short, because the rock under her is tall. The lamp sits low, so I can wave at the fishers.', 'Nobody has ever fallen down my stairs. There are nine.', 'Small and round and stubborn. Like me.'],
  pagoda: ['The roofs are for the rain. The bells are for luck. The lamp is for the ships. Do not mix them up.', 'Five roofs, one for every sea I have heard of. I am told there are more.', 'The little bells ring when a boat goes by that is thinking of home.'],
};
const LH_WEEK = ['Market day is Wednesday. Bring fish, not complaints.', 'The floating market sails by on Fridays. Bring coin, and a bag with no holes.', 'The regatta is on Sunday afternoons. Do not stand in the way of the canoes.', 'The whales pass in numbers on Thursdays. Always the same direction. I do not ask why.', 'Low tide uncovers the wrecks. Go then, with a strong back.', 'A red sky in the evening means a storm in the afternoon after. Ask me how I know.', 'Saturday night the lanterns go up in the villages. Make for any harbour and join in.'];
// the recorded gull colony: silent far off, fades up inside ~120 units of the nearest circling gull, full close in.
// Gulls go quiet at night, in storms and rain, and as the dread rises (they stop sounding like gulls).
function gullLevel(night) {
  const d = fauna.nearBird;
  if (!(d < 160)) return 0;
  const near = 1 - clamp((d - 8) / 112, 0, 1);
  return near * near * (1 - night * 0.8) * (1 - weather.storm * 0.7) * (1 - weather.rain * 0.4) * (1 - smoothstep(0.2, 0.35, rt.dread));
}
// the quiet coast bed (soft breeze, small waves, far gulls): rises over the last ~110 units before an island's shore and is
// full while you are moored or ashore. Fades away with the dread like the gulls and in storms.
function coastLevel(moored, night) {
  const near = world.nearest(ship.pos.x, ship.pos.z, 110);
  let k = near ? 1 - clamp(world.lastEdge / 110, 0, 1) : 0;
  k = moored ? 0.3 : k * k * 0.75;   // docked: the coast drops to a quiet 30% so the harbour and the music come through
  return k * (1 - night * 0.5) * (1 - weather.storm * 0.8) * (1 - smoothstep(0.25, 0.4, rt.dread));
}
// ashore on a big forest island (1): its forest bed plays very quietly. No island is a forest yet (ROADMAP: forest
// islands); when they exist, mark them with desc.forest and this picks them up
function forestLevel(ashore) {
  if (ashore && rt.harbourIsl && rt.harbourIsl.desc && rt.harbourIsl.desc.forest) return 1;
  const g = LM.grove, d = Math.hypot(ship.pos.x - g.x, ship.pos.z - g.z);   // Hollowgreen: the wood can be heard from the water
  return clamp(1 - (d - g.r - 10) / 40, 0, 1) * 0.8;
}
// a fight with raiders is on: cannons are yours and a raider is engaged or close (the battle layer joins the music)
function inBattle() {
  return unlocked(state, 'cannons') && traffic.ships.some((s) => s.hostile && !s.sinking && s.hp > 0 && (s.engaged || Math.hypot(s.x - ship.pos.x, s.z - ship.pos.z) < 110));
}
// the hut's theme, once each time it stands (it may be heard before it is seen: systems/hutmove.js). It rises over the last ~280 units as you sail up to the hut, plays inside, and once
// you have been inside and sailed ~260 units off, it is done for good and the normal music returns
function hutMusicTarget() {
  const st = state.story, hd = world.hutDesc;
  if (rt.hutHum > 0) return Math.min(0.35, rt.hutHum * 0.07);
  if (st.hutMusicDone || !world.hutShown || !hd) return 0;
  if (rt.modal === 'hut') { st.hutEntered = true; return 1; }
  const d = Math.hypot(ship.pos.x - hd.x, ship.pos.z - hd.z) - hd.r;
  if (st.hutEntered && d > 260) { st.hutMusicDone = true; return 0; }
  return 1 - (st.hutHeard === 'music' ? smoothstep(90, 480, d) : smoothstep(90, 280, d));
}
// out on open sea (1) or close to an island (0): the stage-1 music layers fall back near land
function openSea() {
  const near = world.nearest(ship.pos.x, ship.pos.z, 140);
  return near ? smoothstep(10, 60, world.lastEdge) : 1;
}
function lighthouseTidbit() {
  state.story.lh = state.story.lh || {};
  for (const isl of world.islands.values()) {
    const d = isl.desc; if (!d.lhPos || state.story.lh[d.id]) continue;
    if (Math.hypot(ship.pos.x - (d.x + d.lhPos.x), ship.pos.z - (d.z + d.lhPos.z)) > 42) continue;
    state.story.lh[d.id] = 1;
    const k = hash2(d.seed, 17, 3) % 3, own = LH_LINES[lighthouseKind(d)] || LH_LINES.classic;
    let line;
    if (k === 0) line = own[hash2(d.seed, 19, 5) % own.length];
    else if (k === 1) {
      const hs = nearby(world, ship.pos.x, ship.pos.z, 40, 600, 'harbour').filter((o) => o.d.id !== d.id).sort((a, b) => a.dist - b.dist);
      line = hs.length ? `${hs[0].d.name} lies ${bearingName(hs[0].d.x - ship.pos.x, hs[0].d.z - ship.pos.z)} of here, about ${Math.round(hs[0].dist)} fathoms. Good water between.` : own[0];
    } else line = LH_WEEK[hash2(d.seed, 21, 9) % LH_WEEK.length];
    voice('The lamp-keeper', line);
    return;
  }
}
function landHo(d) {
  if (onbQuiet()) return;   // nothing but the first goals for a while
  rt.sightPull = 2;   // the camera eases out a little to take it in (ui/camera.js)
  if (d.id !== '0,-1') objectives.remark(`sight_${d.type}`, rt.dread);
}
rt.placeShown = '', rt.lastSave = 0, rt.lastNear = null, rt.lastHour = Math.floor(state.time * 24);
const shipInput = { steer: 0, sail: 0 };
const MOVE_CODES = new Set(['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

function fireCannons() {
  const r = combat.playerFire(ship, traffic, state, ship.mods, wind);
  if (r === 'ok' || r === 'reload') { if (r === 'ok') audio.play('cannon'); }
  if (r === 'chain') nope('chain', '0');
  if (r === 'bear') { setHelp('The guns are on her sides: bring your side round to them'); setTimeout(() => { if (rt.helpMode === 'tip') setHelp(''); }, 3500); }
  if (r === 'ammo') { nope('ball', '0'); objectives.remark('noammo'); }
  else if (r === 'target') { setHelp('Space fires only at raiders that are attacking you'); setTimeout(() => { if (rt.helpMode === 'tip') setHelp(''); }, 4000); }
}


function completeJobIfHere(d) {
  const j = state.job;
  if (!j || j.toId !== d.id) return;
  const late = j.written ? lineLate(j) : !onTime(state, j);   // 15 s of grace past the deadline (regions.js, G-33); none for the line already written (systems/crown.js)
  j.reward = jobPay(state, j, d.region);   // a Crown deadline and the Crown's record (regions.js)
  if (j.due != null) crownLine(state, late ? 'black' : 'clean');
  const wet = weather.storm > 0.35 ? Math.round(j.reward * 0.6) : 0;   // delivered through a storm: they pay extra
  j.reward += wet; if (wet) objectives.remark('stormpay', rt.dread);
  state.gold += j.reward;
  repOf(state, d.id).deliveries++; repOf(state, j.fromId).deliveries++;
  state.serial[j.fromId] = (state.serial[j.fromId] || 0) + 1;
  state.jobHistory.push({ item: j.item, to: d.name, reward: j.reward });
  state.stats.deliveries++;
  (chip('check', j.item, { dark: j.dark }), coins(j.reward));
  audio.play('treasure');
  state.job = null;
}

// ashore the camera rests on the village, a little to the left so the panel on the right does not cover it
rt.waterRough = -1;
rt.ashoreCam = null, rt.ashoreK = 0, rt.animT = 0;
function frameVillage(d) {
  { const v = placesView(d); if (v) { rt.ashoreCam = v; return; } }   // the island is the menu (ui/harbourplaces.js)
  const dx = d.x - ship.pos.x, dz = d.z - ship.pos.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, px = -uz, pz = ux;
  const up = Math.max(0, d.H - 1.15);   // a village up on a hill or cliff: lift the camera over the lip
  rt.ashoreCam = { pos: new THREE.Vector3(ship.pos.x + ux * 9 - px * 3, 7.5 + up * 1.15, ship.pos.z + uz * 9 - pz * 3), look: new THREE.Vector3(d.x - ux * d.r * 0.2 + px * d.r * 0.3, 2.5 + up * 0.9, d.z - uz * d.r * 0.2 + pz * d.r * 0.3) };
}
// ---- half riddles: now and then an arch holds only half a riddle; the other half is written on a second arch nearby
const halfSeed = (d) => hash2(Math.round(d.x), Math.round(d.z), state.seed + 55) % 3;
function partnerOf(d) {   // the isle holding the other half of this isle's riddle, or null
  if (d.id === '1,-1' || halfSeed(d) !== 0) return null;
  const list = nearby(world, d.x, d.z, 40, 450, 'treasure').filter((o) => o.d.id !== '1,-1' && o.d.id !== d.id && halfSeed(o.d) !== 0).sort((a, b) => a.dist - b.dist);
  return list.length ? list[0].d : null;
}
function backOf(d) {   // an isle whose riddle is half-written on this one
  for (const o of nearby(world, d.x, d.z, 40, 450, 'treasure')) { const p = partnerOf(o.d); if (p && p.id === d.id) return o.d; }
  return null;
}
const halvesOf = (text) => { const w = text.split(' '), k = Math.max(2, Math.round(w.length * 0.55)); return [`${w.slice(0, k).join(' ')} ...`, `... ${w.slice(k).join(' ')}`]; };
function readArch(d) {
  const p = partnerOf(d), dark = d.dread > 0.5;
  if (p && !state.riddles[p.id]) {
    state.riddles[d.id] = halvesOf(d.puzzle.text)[0]; state.halves[d.id] = p.id;
    written(`${state.riddles[d.id]}`, dark);
  } else {
    state.riddles[d.id] = d.puzzle.text;
    written(d.puzzle.text, dark);
    if (p) delete state.frags[p.id];   // its twin's end is already known
  }
  const a = backOf(d);
  if (a) { state.frags[d.id] = halvesOf(a.puzzle.text)[1]; written(state.frags[d.id]); }
  for (const [aid, bid] of Object.entries(state.halves)) {   // a twin has been read: the two halves fit
    if (!state.riddles[bid]) continue;
    const [cx, cz] = aid.split(',').map(Number), ad = world.desc(cx, cz);
    delete state.halves[aid]; delete state.frags[bid];
    if (ad) { state.riddles[aid] = ad.puzzle.text; written(ad.puzzle.text); }
  }
}
// ---- oars: a soft stroke sound while rowing
rt.oarPhase = 0;
function oarTick(dt) {
  if (!(ship.rowing && ship.rowIn !== 0)) return;
  const ph = Math.floor(ship.stroke / (Math.PI * 2));
  if (ph !== rt.oarPhase) { rt.oarPhase = ph; audio.play('oar', { vol: 0.5 }); oarStroke(); }
}

/** a clue is seen: one flag, one added line in the log in another hand, and whatever it grants (clues.js). Never a popup. */
function seeClue(id) {
  const c = markSeen(state, id); if (!c) return;
  state.notes.push({ text: c.line, dark: false });
  if (c.cap === 'streetline') state.story.streetSeen = true;
}
// the world's quiet secrets (secrets.js): what is found
function secretFound(sc) {
  const S = state.story.secrets || (state.story.secrets = {});
  if (sc.kind === 'kestrel') {
    state.collected.add('kestrel'); chestAdd('kestrellamp', regionAt(ship.pos.x, ship.pos.z, state.seed)); state.loot.push({ name: "The Kestrel's bell", value: 40 }); audio.play('treasure'); seeClue('CL-K-a');
    mara('kestrel');   // a lamp, not gold: it cuts the dark (dreamShift)
    state.notes.push({ text: 'Where the two white rocks sat on the Tooth and the Bell: the Kestrel, on the bottom. Her bell still rings.', dark: false });
  } else if (sc.kind === 'tidewreck') {
    state.collected.add(sc.key);
    const loot = abyss.wrongLoot(lootFor(mulberry32(hash2(Math.round(sc.m.x), Math.round(sc.m.z), 41)), rt.dread), state); loot.value = Math.round(loot.value * 1.4 * ship.mods.lootMul * threads.salvageMul()); loot.name = `From the low water: ${loot.name}`;
    state.gold += loot.value; state.loot.push(loot); state.stats.wrecks++; audio.play('treasure'); after(2.4, () => findLook(0.3));
    { const x = threads.onSalvage(); if (x) after(1.5, () => chip('divebell', x)); }
    chip('crate', `${loot.name}  +${loot.value}`, { dark: loot.dark, ms: 4500 });
    if (!S.tideNote) { S.tideNote = 1; state.notes.push({ text: 'Some wrecks only show at low water. The tide hides more than it shows.', dark: false }); }
  } else if (sc.kind === 'camp') {
    const id = sc.key, n = S[id] = (S[id] || 0) + 1;
    if (n === 1) {   // the first time he draws an island on your chart
      let best = null, bd = 900;
      for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) { const o = world.desc(Math.round(sc.m.x / 110) + dx, Math.round(sc.m.z / 110) + dz); if (o && o.puzzle && !state.dug.has(o.id) && !state.riddles[o.id]) { const dd = Math.hypot(o.x - sc.m.x, o.z - sc.m.z); if (dd < bd && dd < gateRadius(state, true) - 40) { bd = dd; best = o; } } }
      voice('The man by the fire', `I was here before the lighthouse at Tama.${best ? ' Give me that chart. There.' : ''}`);
      if (best) { state.discovered[best.id] = state.discovered[best.id] || { name: best.name, type: best.type, x: Math.round(best.x), z: Math.round(best.z) }; giveMap(best.id, 'The man by the fire', true, true); }
      state.notes.push({ text: `Smoke on an empty island: a man who has been there longer than the lighthouse.${best ? ' He drew an island on my chart.' : ''}`, dark: false });
    } else ((n + state.dayN) % 3 === 1 ? voice('The man by the fire', 'The gulls told me you were coming.') : 0);
    S[id + '@'] = state.dayN;   // one visit a day: after that it is just an island again until tomorrow
  }
}
/** the pier tales (secrets.js TALES): rare, once each; the two that matter disagree about everything but their line */
function taleAt(d) {
  const T = state.story.tales || (state.story.tales = {});
  for (const [k, tl] of Object.entries(TALES)) {
    if (T[k]) continue;
    if (tl.harbour === d.id && Math.random() < 0.3) { T[k] = 1; if (tl.note) state.notes.push({ text: tl.note, dark: false }); return { speaker: tl.speaker, text: tl.text, story: true }; }
    if (!tl.harbour && d.id !== '0,-1' && d.id !== '-2,-1' && (T.calm || T.squall) && Math.random() < 0.25) { T[k] = 1; return { speaker: tl.speaker, text: tl.text, story: true }; }
  }
  return null;
}


// ---------------------------------------------------------------- the Table by the Water: the end of a voyage (table.js)
function openTable(arrive = false) {
  if (arrive) { snapshotTable(); rt.chairsSeen = false; }
  if (!rt.bookRead) {   // before anything else, Mara reads the page aloud (systems/conduct.js; owner 2026-11-28: "she reads the book aloud")
    rt.bookRead = true; rt.cardBusy = false; openModal('card'); audio.play('card'); rt.tableCard = true;
    renderCard({ icon: 'pip', art: paintStill('table', `table|${tableGctx().edge}`), title: 'THE BOOK', dark: true, text: `The book lies open at a page in a hand you know. Mara picks it up before you can, and reads it out, slowly, like a list of stores. ${conductReading(state).join(' ')}`,
      choices: [{ label: 'Go on', id: 'read' }] }, () => { closeModal(true); openTable(); });
    return;
  }   // the voyage as it is now, kept aside: a closed ending can come back here (systems/endgame.js)
  const chairs = rt.chairsSeen ? [] : chairLines(extreme(state) === 'heavy');   // the six (seats.js): who has come, before anything can be chosen
  if (chairs.length) {
    rt.chairsSeen = true; rt.cardBusy = false; openModal('card'); audio.play('card'); rt.tableCard = true;
    const book = bookLines();   // all six: their lines in the book, and the empty one under them
    const pages = [...chairs.map((text) => ({ title: CHAIRS.title, node: `table|${seated(state).map(Number).join('')}`, text })), ...(book ? [{ title: 'THE BOOK', node: 'yours', text: book }] : [])];
    const page = (i) => { const g = pages[i]; if (!g) { closeModal(true); openTable(); return; }
      renderCard({ icon: 'pip', whole: true, art: paintStill('seats', g.node), title: g.title, dark: true, text: g.text, choices: [{ label: 'Go on', id: 'read' }] }, () => page(i + 1)); $('cardText').style.whiteSpace = 'pre-line'; };
    page(0); return;
  }
  $('cardText').style.whiteSpace = '';
  const opts = tableOptions(state), memory = (state.story.maraMem || 0) >= 4, again = tableAgain();
  const ask = tableGctx().edge === 'out' && !state.story.edgeAsk ? EDGE_ASK : ''; if (ask) state.story.edgeAsk = 1;   // the questions are said, once (table.js)
  rt.cardBusy = false; openModal('card'); audio.play('card'); rt.tableCard = true;   // closeModal clears it
  rt.cardNext = () => { closeModal(); if (!ENDINGS.leave.off) showEnding('leave'); };   // Sail on: back to the boat, and nothing is over (owner, 2026-12-25)
  const done = $('cardDone'), out = (t, next) => { $('cardOut').textContent = t; cardEl.classList.add('out'); done.style.display = ''; done.textContent = 'Go on'; cardEl.querySelectorAll('#cardChoices button').forEach((b) => { b.disabled = true; }); rt.cardBusy = 'done'; rt.cardNext = next; };
  renderCard({ icon: 'pip', art: paintStill('table', `table|${tableGctx().edge}`), title: 'THE TABLE BY THE WATER', dark: true, text: `${tableGctx().edge === 'none' ? ARRIVAL_BARE : ARRIVAL}${thrownToday(state) ? ` ${SAILED.wait}` : again.line ? ` ${again.line}` : ask ? ` ${ask}` : memory ? ' Mara, quietly: "I do not think we are here to throw."' : ''}`,
    choices: opts.map((o) => ({ label: o.label, id: o.id })) }, (ch) => {
    if (rt.cardBusy) return; rt.cardBusy = true;
    if (ch.id === 'throw') {
      const r = tableThrow(); audio.play('roll_d20', { rate: 0.8 });   // after She Rises and a return: the same face again
      state.hut = state.hut || { rolls: [], wins: 0, fails: 0, lastDay: -1, visits: 0 }; state.hut.rolls.push({ n: r.n, day: state.dayN, last: true }); state.story.tableDay = state.dayN;
      if (!r.end) state.notes.push({ text: SAILED.book(r.n), dark: true });
      const words = ['', 'one', 'two', 'three'];
      out(`The die clatters across the table. ${r.n}.${r.w ? ` She turns the book round. It ${r.w > 0 ? 'gives' : 'takes'} ${words[Math.abs(r.w)]}.` : ''}${r.end ? '' : ` ${SAILED.said}`}`, () => { closeModal(); if (r.end) showEnding(r.end, r); else { autosave(); after(3, () => objectives.mate.say(SAILED.mara)); } });
    } else if (ch.id === 'ask') {   // she does not tell sailors apart: to her they are all one, the sailor (CANON 2026-11-12). Never explained.
      state.story.asked = 1;
      out('She writes your question on a clean line: WHO COUNTS? Under it, one word. YOU. Every line above it, as far back as the book goes, ends with the same word.', () => { closeModal(true); openTable(); });
    } else if (ch.id === 'mara') {   // she wants to try; the die does not move for her. Never explained.
      state.story.maraTried = 1;
      out('Mara reaches for the die. Her fingers close round it, and it does not move. She tries again. "Slippery thing," she says, and laughs, a little too quickly.', () => { closeModal(true); openTable(); });
    } else { closeModal(); showEnding(ch.id); }
  });
  done.style.display = ''; done.textContent = 'Sail on';   // always there: choosing it is going back to the boat without a throw (rt.cardNext above)
}
function showEnding(id, roll = null, played = false) {
  const e = ENDINGS[id]; if (!e) return;
  if (id === 'tune' && !played) { humGame(audio, () => showEnding(id, roll, true)); return; }   // hum it first: nobody can fail it (systems/endscenes.js)
  state.story.ending = { id, day: state.dayN, n: roll ? roll.total : null };
  const el = $('ending'); el.classList.toggle('dark', !!e.dark);
  el.querySelector('h1').textContent = e.title;
  el.querySelector('div').innerHTML = e.lines.map((l) => `<p>${l}</p>`).join('');
  el.classList.remove('live');
  $('endArt').src = paintStill('table', `${id}|${tableGctx().edge}`);   // the painted still, if there is no card
  rt.endCard = cardFor(id); if (rt.endCard) $('endArt').src = rt.endCard;   // the ending's card (endcards.js)
  if (id === 'dreams' && rt.endCard && !dreamsSetup()) rt.endCard = null;   // Good Dreams: the Gull where the card shows her
  if (EPILOGUE[id]) state.notes.push({ text: EPILOGUE[id], dark: !!e.dark });   // the Ship's book keeps how it ended
  if (id === 'tune' && audio.layers) audio.layers.keepTune(80);   // the Two Players' own recordings: he starts, she answers
  onEnding(id, roll);   // what it sets going, and which buttons it has (systems/endgame.js)
  audio.play('ending'); autosave();
  // three endings are played, not shown a card (owner, 2026-12-20; systems/endscenes.js, seatroom.js)
  if (id === 'rises') {   // no card and no button (owner, 2026-12-22): the scene and its lines, the camera eases back to the ship, five seconds on the Eye opens, and the sky goes black over it (abyss.js)
    rt.endCard = null; el.querySelector('div').innerHTML = '';
    playShot(id, e.lines, () => { releaseLive(4); hold(); setTimeout(() => { abyss.solo = 'leviathan'; rt.forced = 1; abyss.startEnding(true); }, 9000); });
    return;
  }
  if (id === 'tune' || id === 'sleep' || id === 'dreams') {   // a live scene each, the line over it, then the card's buttons over the live view (systems/endscenes.js SHOTS)
    rt.endCard = null; el.querySelector('div').innerHTML = ''; playShot(id, e.lines, () => el.classList.add('live', 'show')); return;
  }
  if (id === 'errand') { rt.endCard = null; el.querySelector('div').innerHTML = ''; playLastErrand(e.lines[0], () => el.classList.add('live', 'show')); return; }   // (systems/lasterrand.js)
  if (id === 'leave') { walkBack(e.lines[0]); return; }   // the ship takes you away by herself, the Table shrinking in her stern
  if (id === 'sit') { startSeat(rollCredits); return; }   // the room, then the last look from the hut (systems/endgame.js)
  el.classList.add('show');
}
function rollCredits() {   // end the voyage: the credits, then back to the title (the save keeps the voyage where it ended)
  $('ending').classList.remove('show'); const c = $('credits'); c.classList.add('show');
  const go = () => { location.href = location.pathname; }; c.addEventListener('click', go, { once: true }); setTimeout(go, 19000);
}
$('endTitle').addEventListener('click', rollCredits);
initEndgame();   // the closed endings' buttons on this card and the title (systems/endgame.js)
$('endGo').addEventListener('click', () => {
  const e = state.story.ending; $('ending').classList.remove('show', 'live'); if (!e) return;
  if (e.id === 'rises') releaseLive(); else if (e.id === 'tune' || e.id === 'sleep') releaseLive(); else if (e.id === 'dreams' || e.id === 'errand') releaseLive(3);   // the scripted scene lets go of the camera and the helm
  if (e.id === 'rises') { abyss.solo = 'leviathan'; rt.forced = 1; abyss.startEnding(true); return; }   // the Eye opens, and nobody wakes: the voyage is over
  if (e.id === 'sit') { startSeat(rollCredits); return; }   // the book, then a ship you do not know (systems/endgame.js)
  if (e.id === 'sleep' || e.id === 'tune') {   // the sea is quiet again: morning, off Tama, as if you had only been out for the night (Good Dreams: nothing changes)
    state.story.peakDread = 0; rt.forced = null; rt.dread = 0.02; abyss.k = 0; state.time = 0.3;
    ship.pos.set(0, 0, -25); ship.heading = 0; ship.speed = 0; ship.vel = null; rt.camHeading = 0; rt.yawT = 0; objectives.mate.queue.length = 0;
  }
  if (e.id === 'dreams' && rt.endCard) { const m = ENDINGS[e.id].mara; unpixelate(rt.endCard, () => { if (m) objectives.mate.say(m); }); return; }   // the card turns back into the game, where the Gull lies (endcards.js)
  if (ENDINGS[e.id].mara) objectives.mate.say(ENDINGS[e.id].mara);
  if (e.id === 'errand') after(40, () => objectives.mate.say(LAST.after));
});
initShipTrade();   // (ui/shiptrade.js)

// each village draws its chart in its own voice (a note goes into the journal)
const CHART_NOTES = {
  whitewash: 'in the margin, in white paint: "Mind the reef. It is not painted."', lanterns: 'pencilled by lamplight: "Every island has a light somewhere. Find it before dark."',
  nochildren: 'in a very tidy hand: "There is an island near here we do not visit. We are quite sure of that."', choir: 'a few bars of music in the margin. You hum them. They stay.',
  nightboats: 'a greasy thumbprint on the best fishing water: "Go at night. They come up for the lamps."', kites: 'small drawn kites mark the windy side of every island.',
  bells: 'twelve little bells drawn along the coast, one for each island the bell can be heard from. There are thirteen.', laundry: 'a blue stain in one corner. Somebody washed this chart.',
  statues: 'a small carved face drawn over one island. Underneath: "Do not look back."', silent: 'no words at all. Only careful arrows, and one island circled twice.',
};
function revealAround(x, z) {   // a hand-drawn chart: every island within three cells goes on the map
  const cx = Math.round(x / 110), cz = Math.round(z / 110); let k = 0;
  for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const o = world.desc(cx + dx, cz + dz); if (o && !o.hut && !state.discovered[o.id]) { state.discovered[o.id] = { name: o.name, type: o.type, x: Math.round(o.x), z: Math.round(o.z) }; k++; } }
  return k;
}
// ---- false rumours: about one in three is wrong. Most lead to nothing at all; a few lead somewhere stranger.
const FALSE_STRANGE = [   // what is seen there is in maralines.js (strange0, strange1); the third is a note, read as it stands
  { note: 'A table for two on a bare island, tea still warm. One cup said Merry Gull.' },
  { note: 'A bottle with a drawing of the island I was standing on. A cross, where my feet were.' },
  { note: 'A cairn of white shells. "Thank you for coming. We were not sure you would."', loot: 'a white shell, still warm' },
];
function falseRumour(from) {
  const rng = mulberry32(hash2(state.seed, Object.keys(state.rumoured).length, 31 + state.dayN));
  if (rng() > 0.32) return null;
  const list = [];
  for (const ty of ['sandbar', 'jungle', 'rocky', 'atoll', 'mangrove']) for (const o of nearby(world, from.x, from.z, 60, 520, ty)) if (!state.discovered[o.d.id] && !state.rumoured[o.d.id] && !o.d.hut) list.push(o);
  if (!list.length) return null;
  const o = list[Math.floor(rng() * list.length)];
  return { id: o.d.id, name: o.d.name, x: o.d.x, z: o.d.z, dist: o.dist, variant: rng() < 0.35 ? 1 + Math.floor(rng() * FALSE_STRANGE.length) : 0, pick: Math.floor(rng() * 4) };
}
function resolveFalseRumour(d, r) {
  const v = r.fake;
  if (!v) { mara('nothing'); return; }
  const st = FALSE_STRANGE[v - 1];
  (v === 3 ? written('Thank you for coming. We were not sure you would.', true) : mara(`strange${v - 1}`)); state.notes.push({ text: st.note, dark: true });
  if (st.loot) state.loot.push({ name: `From ${d.name}: ${st.loot}`, value: 0, dark: true });
  if (!state.story.strangeRumour) { state.story.strangeRumour = true; after(2.5, () => objectives.mate.say('Captain... that was no treasure. Who goes to this much trouble to make a rumour come true?', true)); }
}

function discover(isl) {
  const d = isl.desc;
  if (state.discovered[d.id]) return;
  state.discovered[d.id] = { name: d.name, type: d.type, x: Math.round(d.x), z: Math.round(d.z) };
  state.gold += 5;
  const rum = state.rumoured[d.id]; if (rum) rum.found = true;
  if (d.type === 'harbour' && d.id !== '0,-1' && !rt.modal) {   // a harbour found for the first time: its name, big (owner, 2026-11-19: "bring back the land ho for the harbours")
    const el = $('landho'); el.querySelector('b').textContent = 'LAND HO'; el.querySelector('span').textContent = d.name; el.querySelector('small').textContent = '';
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  } else if (!onbQuiet() && rt.dread < 0.5) (chip('pin', d.name), coins(5));   // no gold toasts in the deep dread
  if (rum && rum.fake !== undefined) after(1.8, () => resolveFalseRumour(d, rum));
  audio.play('discover');
}

initShipyard();   // (ui/shipyard.js)

// ---------------------------------------------------------------- combat helpers
rt.lastHit = -99, rt.shake = 0;
// Weather that pushes back: storms shove the ship sideways and waves hitting the side wear the hull;
// a dead calm leaves only the oars. Thick fog (later in the voyage) fogs the instruments too.
rt.stormWear = 0, rt.galeWear = 0, rt.bellT = 0;
const STRONG_STORM = 0.65;   // only above this does the weather hurt the ship (owner, 2026-12-25: damage only from strong storms and raiders)
const ROW_HOLD = 0.2;   // the share of a storm's shove that still reaches a ship under oars (was 0.6)
function stormAndCalm(dt) {
  const st = weather.storm, sail = ship.trim;
  if (st > 0.15) {
    const gust = 0.6 + 0.4 * Math.sin(rt.tNow * 0.9) * Math.sin(rt.tNow * 2.3);
    const push = st * gust * (2.4 + 3.2 * sail) * (ship.rowing ? ROW_HOLD : 1) * dt;                  // shoved downwind, more with the sail up; the oars hold most of it off (owner, 2026-12-11: rowing into a storm made no way at all)
    ship.pos.x += Math.sin(wind.dir) * push; ship.pos.z -= Math.cos(wind.dir) * push;
    const side = Math.abs(Math.sin(angleDiff(ship.heading, wind.dir)));   // waves run with the wind
    const salt = (hasTrait(state, 'salt') ? 0.5 : 1) * ((state.upgrades.hull || 0) >= 2 ? 0.5 : 1);   // an iron-banded hull rides storms better
    if (st > STRONG_STORM && side > 0.6) {   // waves hitting the side, in a strong storm only
      rt.stormWear += dt * st * (side - 0.5) * (0.15 + 1.9 * Math.max(0, sail - 0.2)) * (ship.rowing ? 0.5 : 1) * 1.4 * salt;   // (owner, 2026-11-26: "always damage, even at half mast or with oars"): sails in or oars out, a quarter of it
      if (rt.stormWear > 1 && !state.hints.headSea) { state.hints.headSea = true; if (!objectives.mate.busy) objectives.mate.say('Put her bow to the waves, Captain, or run before them. Never side-on.'); }
      if (rt.stormWear >= 4) { rt.stormWear = 0; hurtPlayer((7 + 8 * rt.dread) * (1 - 0.5 * onRoad(ship.pos.x, ship.pos.z)) * (1 - 0.12 * (state.upgrades.hull || 0)));   /* a stronger hull takes a storm better */ objectives.remark('broadside', rt.dread); }   // deep water hurts more (systems/danger.js)
    }
    // a gale with the sails out tears at the rigging, whatever the heading: reef them (S) or take the oars
    if (st > STRONG_STORM && sail > 0.6 && !ship.rowing) {   // half sail is safe in a gale; only the full press of canvas tears
      rt.galeWear += dt * (st - 0.4) * (sail - 0.55) * 1.0 * salt;   // full storm, full sail: a hit every 4-5 s
      if (rt.galeWear >= 1) { rt.galeWear = 0; hurtPlayer(6); if (!state.hints.gale) { state.hints.gale = true; mara('gale'); } }
    } else rt.galeWear = Math.max(0, rt.galeWear - dt * 0.2);
  }
  if (weather.calm > 0.5) {
    objectives.remark('calm', rt.dread);
  }
  // the wind has died (a dead calm, or a place that takes it): she says so once each time, or a still ship reads as a broken one
  const noWind = weather.calm > 0.5 || (rt.megaWind ?? 1) < 0.3;
  if (noWind && !rt.saidNoWind && !ship.rowing && ship.trim > 0.3 && !rt.modal && !eventQuiet()) { rt.saidNoWind = true; mara('noWind'); }
  else if (!noWind && weather.calm < 0.1) rt.saidNoWind = false;
  if (weather.redSky > 0.4) objectives.remark('redsky', rt.dread);
  const thick = weather.fog > 0.5 && (state.dayN >= 3 || rt.dread > 0.3);
  document.body.classList.toggle('fogged', thick);
  if (thick) {
    objectives.remark('thickfog', rt.dread);
    if ((rt.bellT -= dt) <= 0) { rt.bellT = 14 + Math.random() * 8; audio.play('fogbell', { vol: 0.5 }); }   // unlisted, so silent: only Tama's noon bell sounds (owner, 2026-11-14)
  }
}

initEncounters();   // (ui/encounters.js)

initStoryBeats();   // (systems/storybeats.js)

// ---------------------------------------------------------------- captain's log
const logbook = new Logbook({ slip: () => slipInfo(), eta: (d) => etaText(d), abyss, state, world, ship, seed: state.seed, locked: (tab) => !isOpen(state, 'log', tab), toast: (t) => toast(t), close: () => closeModal(), mate: objectives.mate, dread: () => rt.dread, mood: () => maraMood(), tabOpened: (t) => tabOpened(t),
  retrack: () => sea.syncQuests(state.quests.filter((q) => q.id === state.tracked)),
  gate: () => gateRadius(state, true), track: () => trackTarget(),
  rebuildLog,
  skipGoal: () => { const g = objectives.current; if (!g) return; if (g.onDone) g.onDone({ state, world, ship, giveMap, forceCalm: setCalm });
    if (g.id === 'perrin') perrinNote(); if (g.id === 'gossip') told('chart');
    state.goals.i++; const n = objectives.current; if (n && n.onStart) n.onStart({ state }); } });

// ---------------------------------------------------------------- main loop
const GLASS = new THREE.Color('#07030d');
const _v = new THREE.Vector3();
// the frame's fixed colours, made once (task R6: nothing is allocated per frame); _tc is scratch for a colour read from data
const BANK_FAR = 48, BANK_NEAR = 4;   // how far you see deep in the Halved Isle's bank
const C_WHITE = new THREE.Color(1, 1, 1), C_FOGWALL = new THREE.Color('#b8c0c4'), C_LOSTFOG = new THREE.Color('#c8ced0'), C_BEAM_DREAD = new THREE.Color('#ff50d0'),
  C_WAKE_NIGHT = new THREE.Color(0.35, 1, 0.9), C_WAKE_DREAD = new THREE.Color(1, 0.4, 0.95), _tc = new THREE.Color();
initCamera2();   // (ui/camera.js)
rt.lastTs = performance.now();
function frame() {
  requestAnimationFrame(frame);   // asked first, so one thrown error in a system cannot stop the game for good (lead audit 2026-12-15)
  const nowTs = performance.now();
  const rawDt = Math.min(0.05, (nowTs - rt.lastTs) / 1000);
  rt.lastTs = nowTs;
  if (rt.introT >= 0) { rt.introT += rawDt; if (rt.introT >= INTRO_DUR) endIntro(); }
  endScenesTick(rawDt);   // a scripted ending shot: the camera, the ship's own sail (systems/endscenes.js)
  if (rt.seatPan) seatPanTick(rawDt);   // Your Seat's last look: the world running faster and faster (systems/endgame.js)
  const live = rt.started && !rt.modal && rt.introT < 0 && !rt.over;   // rt.over: a closed voyage (systems/endgame.js)
  const stop = rt.hitstop > 0; if (stop) rt.hitstop -= rawDt;   // hitstop: the world holds still for a blink after a hit (storybeats.js hurtPlayer)
  const dt = (live && !stop ? rawDt : 0) * (rt.seatPan ? rt.seatPan.speed : rt.endSpeed || 1);   // simulation time: frozen while a menu is open; Your Seat's pan runs it fast
  const ashore = rt.modal === 'harbour' || rt.modal === 'yard' || (rt.modal === 'card' && !!rt.cardAshore);
  const vdt = live || ashore || rt.titleScene ? rawDt : 0;  // ashore the world keeps moving (people, gulls, waves) while the clock stands still
  rt.tNow += dt; rt.animT += vdt;
  noonBellTick(vdt);   // Tama's bell swings at noon (world time: it keeps going ashore)
  leadTick();   // the Halved Isle by light: the leader's beam lies still (systems/leadlight.js)
  passesTick(vdt);   // the other ways through: still beams, slicks, the Ribs' sets (systems/passes.js, T4)
  stampNotes(state.notes, regionAt(ship.pos.x, ship.pos.z, state.seed));   // the Ship's book keeps the water each note was taken down in (item 3)
  laterTick();   // story delays that have come due (systems/later.js): never inside a menu, and they wait out the quiet
  const stepT = Math.floor(rt.animT * 12) / 12;

  // ---- time of day & wind
  if (live) { const pt = state.time; state.time = wonders.clock(pt, advanceTime(state.time, dt), ship); if (state.time < pt) state.dayN++;
    if (pt < 0.5 && state.time >= 0.5) noonBells();
    if (lowWater() && !state.hints['low:moon'] && laterOK() && !objectives.pending && !objectives.mate.busy && !eventQuiet()) { state.hints['low:moon'] = true; objectives.mate.say('The sea has gone out a long way tonight, Captain. It does that round a new moon, and a full one.'); }   // no tides: the sea draws back on those nights (systems/calendar.js)
    if (pt < 0.27 && state.time >= 0.27) weekMorning(); }
  wind.update(dt); megaTick(dt); megaWind(wind); markTick(dt);
  if (dt > 0) { state.buffs.speed = Math.max(0, state.buffs.speed - dt); state.buffs.dig = Math.max(0, state.buffs.dig - dt); }
  ship.buff = (state.buffs.speed > 0 ? 1.15 : 1) * (life.meal(state) === 'pie' ? 1.06 : 1);
  { const m = life.meal(state); ship.trimMul = m === 'bread' ? 1.7 : 1; ship.lampBoost = m === 'tea' ? 1.6 : 1; }   // the house dish you ate (harbourlife.js)
  ship.lampOut = rt.lampOut; ship.tuneWay = rt.tuneWay ?? null; ship.oneShadow = !!rt.shadowNight; ship.flame = rt.lampFlame || null; ship.lampBlue = rt.lampBlue || 0; ship.stormLight = weather.heavy || 0;   // the lantern also shows in a storm
  const sec = sectorAt(ship.pos.x, ship.pos.z, state.seed);
  if (sec.id !== rt.curSector) {
    rt.curSector = sec.id;
    if (!state.sectorsSeen.includes(sec.id)) state.sectorsSeen.push(sec.id);
    // no toast at the line: the place line names the sector and the crossing is slow (G-32, owner 2026-11-16)
  }
  { // early chapters: a gentler wedge into the wind, and around Tama the wind leans across the first routes
    const early = !goalReached(state, 'calm');
    let want = wind.raw;
    ship.floorMin = early ? 0.45 : 0; ship.wedge = (early ? 0.68 : 0.6) * Math.PI; ship.wedgeEnd = (early ? 0.97 : 0.95) * Math.PI;
    if (early && !rt.titleScene) {
      const t = world.desc(0, -1), g = world.desc(1, -1), dTama = Math.hypot(ship.pos.x - t.x, ship.pos.z - t.z);
      const k = clamp(1 - (dTama - 450) / 150, 0, 1);
      if (g && k > 0) { const target = Math.atan2(g.x - t.x, -(g.z - t.z)) + Math.PI / 2; want = target + angleDiff(target, want) * (1 - 0.75 * k); }
    }
    if (rt.edge) want = rt.edge.windTo;   // at the Edge the air goes over the lip too (systems/edge.js)
    wind.dir += angleDiff(wind.dir, want) * Math.min(1, dt * 0.45);   // the felt wind swings round over a few seconds
  }
  if (!storyOn('diver') && state.hut && state.hut.rolls.length && !state.story.glimpse) state.story.glimpse = 1;   // he does not come (stories.js); the hush that waits for him must not wait either
  { // the glimpse: once, a little while after you sail away from your first throw at the hut
    const hd = world.hutDesc;
    if (hd && world.hutShown && Math.hypot(ship.pos.x - hd.x, ship.pos.z - hd.z) < 400) rt.quietUntil = Math.max(rt.quietUntil, rt.tNow + 30);   // the hut is within about 30 s of sailing
    // after the first throw, whatever harbour comes first: the diver always comes, and only in open water (owner, 2026-12-02)
    if (live && state.hut && state.hut.rolls.length && !state.story.glimpse && hd && Math.hypot(ship.pos.x - hd.x, ship.pos.z - hd.z) > 150 && openWater(ship.pos)) {
      rt.glimpseWait += dt;
      if (rt.glimpseWait > GLIMPSE_WAIT && !objectives.mate.busy) { state.story.glimpse = 1; glimpse.start(ship); }
    }
    if (live && glimpse.update(dt)) { rt.quietUntil = rt.tNow + 30; after(2.5, () => objectives.mate.say('Captain? You went quiet.'), { quiet: false }); }
    audio.hush(Math.max(glimpse.k * 0.97, rt.edgeHush || 0, rt.tableHush));   // the glimpse, the Edge (systems/edge.js), the Table's approach (systems/endgame.js)
  }
  const windNow = { dir: wind.dir, strength: Math.min(1.4, wind.strength * (1 + 0.25 * weather.storm)) * (1 - 0.92 * weather.calm) * (1 - glimpse.k) };
  // no wind-shift toast: the wind ring shows it (G-32, owner 2026-11-16)

  // ---- ship
  shipInput.steer = (keys.has('KeyD') || keys.has('ArrowRight') || touch.R ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') || touch.L ? 1 : 0) || rt.padSteer || 0;   // the pad's stick by its angle (gamepad.js, G-11); keys win
  shipInput.sail = (keys.has('KeyW') || keys.has('ArrowUp') || touch.U ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') || touch.D ? 1 : 0);
  if (!live || digGame.active || rt.lostK > 0.3 || rt.seatPan || rt.endLock) { shipInput.steer = 0; shipInput.sail = 0; }   // (lost in fog: the helm does not answer)   // (probing the shore: the keys move over the beach)
  { const look = (keys.has('KeyX') ? 1 : 0) - (keys.has('KeyZ') ? 1 : 0) || rt.padLook || 0;   // the pad's right stick by how far it is pushed (gamepad.js); keys and bumpers win
    if (live && look) { rt.yawT += look * dt * 1.8; rt.lastCamInput = rt.tNow; } }
  if (keys.has('KeyV')) { rt.yawT = 0; rt.lastCamInput = rt.tNow; }
  // the camera stays where you put it: it no longer swings back behind the boat by itself (owner 2026-11-18); V resets it
  if (live && keys.has('KeyR')) rt.pitchT = clamp(rt.pitchT - dt * 0.8, PITCH_MIN, 1.35);
  if (live && keys.has('KeyF')) rt.pitchT = clamp(rt.pitchT + dt * 0.8, PITCH_MIN, 1.35);
  if (live && rt.padTilt) { rt.pitchT = clamp(rt.pitchT + rt.padTilt * dt * 0.8, PITCH_MIN, 1.35); rt.lastCamInput = rt.tNow; }   // LB or RB held + right stick (gamepad.js)
  camInput(dt, live, keys); if (live) rumbleTick();   // zoom by keys and pad (G-15); rumble for the anchor and the strain (G-19)
  ship.calm = weather.calm;   // a dead calm shows on her: the canvas hangs and the pennant drops (ship.js place)
  if (live || params.get('autostart')) ship.update(dt, shipInput, windNow, rt.tNow);
  towTick();   // a boat on the line slows her (systems/tow.js)
  if (live && dt > 0) { stormAndCalm(dt); tabletopTick(dt); seaGate(dt); clueTick(dt); seamTick(dt); tackTick(dt); seaTick(dt, windNow); oilTick(dt); sailTick(dt, windNow); fogLost(dt); }
  rt.tg = getInteract();   // what E would do here: once a frame (systems/interact.js); the anchor, E and the prompt all read it
  if (live) { anchorTick(); oarTick(dt); }
  if (live && Math.floor(rt.tNow * 0.7) !== Math.floor((rt.tNow - dt) * 0.7)) flushToasts();   // a held message every 1.4 s, once the quiet is over
  if (live && dt > 0) edgeTick({ dt, dread: rt.dread, ship, quiet: eventQuiet() || !!rt.modal || rt.lostK > 0.01 || !!rt.gateLost || weather.calm > 0.5, world,
    fadeEl: $('fade'), onDone: (way) => { rt.quietUntil = rt.tNow + 30; if (way === 'over') abyss.wake('edge'); } });   // the Edge, once, at the deepest dread; over the lip, you wake off Tama
  uncannyTick(dt, { live }); seacraftTick(dt, rawDt, live);   // the ghost wake, the holding sail, look astern (systems/uncanny.js)
  if (live && dt > 0) sightTick({ dt, quiet: glimpse.active || endQuiet() || rt.tNow < rt.quietUntil || !!rt.edge || rt.lostK > 0.01 || !!rt.gateLost || !!abyss.ending, fight: inBattle(), fog: Math.max(rt.gateFog || 0, places.fog || 0, places.bankFog || 0) });   // the second sea, the ten seconds, the Eye (systems/sights.js)
  if (live && dt > 0) omenTick({ dt, quiet: eventQuiet() || !!rt.modal || !!rt.edge });   // omens: wrong small things in empty water (systems/omens.js)
  if (live && dt > 0) lostTick({ dt, dread: rt.dread, sighting, ship, world, quiet: eventQuiet() || !!rt.modal || !!rt.edge });   // the sailors who went mad
  if (live && dt > 0) { const t0 = world.desc(0, -1); homeTick({ dt, tamaDist: t0 ? Math.hypot(ship.pos.x - t0.x, ship.pos.z - t0.z) : 1e9, ringing: noonPending() > 0, hour: state.time * 24 }); }   // home is gentle: the noon hush and the noon slack
  if (live && dt > 0) lullabyTick({ dt, free: !!freeCaysNow(), night: tod.night, storm: weather.storm });   // the Two Players keep the Cays quiet
  ritualTick(rawDt, ship); if (live && dt > 0) { guitarTick(dt, ship, tod.night); unseenTick(dt, ship); }   // what the endings leave behind (systems/endgame.js)
  const solid = [];
  traffic.solids(solid); homeMarks.solids(solid); sea.solids(solid); sighting.solids(solid); secrets.solids(solid); megaSolids(solid); seaFrame(solid.slice().concat(megaNoLife()), namedSolids);   // seaFrame: what the sea's small life keeps clear of (seaclear.js)
  fauna.solids(solid); namedSolids(solid, ship.pos.x, ship.pos.z);
  { const bx = ship.pos.x, bz = ship.pos.z;
    if (world.collide(ship.pos, 2.2) | pushOut(ship.pos, 2.2, solid)) {
      // only the way she makes INTO the obstacle is taken off: pressed bow-on she stops, alongside she slides, and turned away (or backing
      // water) she pulls clear at once. It used to take a tenth of her speed every frame whatever her heading, so the oars, which build
      // up slowly, could never get her off a shore (owner, 2026-12-14: "close to land the oars don't move the ship at all")
      const nx = ship.pos.x - bx, nz = ship.pos.z - bz, nl = Math.hypot(nx, nz);
      const sg = ship.speed >= 0 ? 1 : -1, into = nl > 1e-6 ? clamp(-(Math.sin(ship.heading) * nx - Math.cos(ship.heading) * nz) * sg / nl, 0, 1) : 0;
      if (ship.speed > 3 && into > 0.3 && dt > 0) audio.play('bump', { vol: clamp(ship.speed * into / 10, 0.3, 1) });
      ship.speed *= Math.exp(-6.3 * into * dt);   // head-on: about a tenth a frame at 60 fps, as before
      ship.blockT = 0.8; if (nl > 1e-6) ship.blockN = [nx / nl, nz / nl];   // which way the obstacle pushed her (storybeats.js fogLost feels round it)
    } }

  // ---- dread + stage palette + time of day
  const dreamsKept = !!(state.story.ending && state.story.ending.id === 'dreams');   // after Good Dreams there is no dread at all, anywhere (owner, 2026-11-19)
  const target = rt.forced !== null ? rt.forced : dreamsKept ? 0 : unseenDread(guitarDread(lullDread(clamp(felt() + homeShift(dreamShift(), Math.hypot(ship.pos.x, ship.pos.z)), 0, 1))));   // the Cays' night quiet holds it down (systems/lullaby.js); the guitar's night, the Unseen Throw's turn (systems/endgame.js)
  rt.dread += (sightTarget(target) - rt.dread) * Math.min(1, rawDt * (rt.forced !== null ? 1.2 : 0.4));
  if (params.get('shot')) rt.dread = target;
  if (rt.glitchT > 0) { rt.glitchT -= rawDt; rt.dread = settings.comfort.flash ? 1 : rt.preGlitch; if (rt.glitchT <= 0) { rt.dread = rt.preGlitch; hutEl.classList.remove('glitching'); } } // the hut's bad throw
  rt.dread = sightDread(rt.dread);
  rt.dark = rt.dread > DARK_THRESHOLD; eerieTick(rt.dread);
  const stage = sampleStage(rt.dread);
  stage.wave *= deepSwell(rt.dread);   // the deep seas' swell: one number for the drawn sea and every floating hull (systems/deepseas.js)
  regionLook(stage, ship.pos, rawDt, rt.dread, state.seed, sightFair(rawDt));   // each region's own light, blended slowly across borders (systems/regionlook.js)
  stage.fogFar *= VIEW_FAR; stage.fogNear *= VIEW_NEAR;   // see a little further: islands show before you are on top of them (owner, 2026-12-02)
  nightViewNow();
  applyTimeOfDay(stage, sightHour(megaHour(state.time)), rt.dread);
  rt.sunScale = stage.sunElev / 0.62;   // how high the sun climbs today (the dig's noon shadow uses it)
  stage.wave *= 0.7 + 0.5 * wind.strength;
  weather.update(dt, wind.t, rt.dread, wind.dir, wind.strength, camera, tod);
  weather.apply(stage, tod.night);   // the weather's greys are darkened at night (visual QA)
  homeLook(stage);   // the noon hush near Tama (systems/home.js)
  if (rt.titleScene && rt.titleScene.sc.tint) { const t = rt.titleScene.sc.tint; stage.skyTop.lerp(_tc.set(t.top), t.k * 0.6); stage.skyHorizon.lerp(_tc.set(t.hor), t.k); stage.fog.lerp(_tc.set(t.fog), t.k); }
  stage.fogFar += ship.mods.fogBonus; stage.fogNear += ship.mods.fogBonus * 0.5; ritualLook(stage);
  uncannyLook(stage, rawDt);   // warm colours drain, the middle distance goes milky, the light dims under no cloud (systems/uncanny.js)
  stage.wave *= sightWave(); stage.wave *= 1 - 0.85 * glimpse.k;   // the sea goes flat
  rt.seaWave = stage.wave;
  const fogK = Math.max(rt.gateFog, places.fog, rt.lostK);   // the fog wall at the edge of the chapter, or the bank round the Halved Isle
  { const L = state.upgrades.lantern || 0, dk = Math.max(tod.night, weather.fog || 0, (weather.heavy || 0) * 0.7);   // a lit lantern lets you see further in the dark and in fog: +15% a level
    const tea = life.meal(state) === 'tea' ? 0.25 : 0;
    if ((L || tea) && !rt.lampOut && dk > 0.05) { const k = 1 + (0.15 * L + tea) * dk; stage.fogFar *= k; stage.fogNear *= k; } }
  if (farLightTick(dt, !!rt.lampOut, tod.night) && freeCaysNow() && tod.night > 0.5 && !state.story.lampLights && laterOK() && !eventQuiet() && !objectives.mate.busy) { state.story.lampLights = 1; objectives.mate.say(LIGHTS_LINE); }   // far lights come up with the lamp out (systems/farlights.js, P-FREE-3)
  if (rt.lampOut) {   // no lamp: the dark comes in close, as close as the moon and the sky let it (owner, 2026-12-02: never pitch black by moonlight)
    const m = moonSeen(weather), n = smoothstep(0.35, 0.8, tod.night);
    stage.fogFar *= 1 - (1 - (LAMP_OUT_FAR + (0.9 - LAMP_OUT_FAR) * m)) * n; stage.fogNear *= 1 - (1 - (0.5 + 0.35 * m)) * n;
    stage.fog.multiplyScalar(1 - (0.35 - 0.25 * m) * tod.night); stage.light *= 1 - (0.25 - 0.2 * m) * tod.night;
  }
  if (fogK > 0) { stage.fogFar = Math.max(30, stage.fogFar * (1 - 0.85 * fogK)); stage.fogNear = Math.max(4, stage.fogNear * (1 - 0.9 * fogK)); stage.fog.lerp(_tc.copy(C_FOGWALL).multiplyScalar(Math.min(1, 0.2 + stage.light * 0.9)), fogK * 0.7); }   // the fog's grey follows the daylight: dark at night, never a pale wall
  if (rt.lostK > 0) { stage.fogFar = Math.max(10, stage.fogFar * (1 - 0.7 * rt.lostK)); stage.fogNear = Math.max(1, stage.fogNear * (1 - 0.9 * rt.lostK)); stage.fog.lerp(_tc.copy(C_LOSTFOG).multiplyScalar(Math.min(1, 0.2 + stage.light * 0.9)), rt.lostK * 0.5); }   // lost: you can barely see the bow
  if (places.bankFog > 0) {   // inside the Halved Isle's bank you see about 50 units and nothing beyond (owner, 2026-11-27): no far light, no outline
    const k = smoothstep(0, 0.85, places.bankFog); stage.fogFar += (BANK_FAR - stage.fogFar) * k; stage.fogNear += (BANK_NEAR - stage.fogNear) * k;
  }
  if (fogK > 0.2) { const k = smoothstep(0.2, 0.9, fogK); stage.skyHorizon.lerp(stage.fog, k * 0.95); stage.skyTop.lerp(stage.fog, k * 0.85); }   // deep in it, the sky goes too: nothing above the fog to see
  abyss.update(dt, { dread: sightReal(rt.dread), live, camera, camYaw: rt.camYaw, ch: rt.camHeading + rt.camYaw });
  stage.wave *= abyss.waveMul;
  const waveT = abyss.waveTime(stepT);
  if (glimpse.active) glimpse.fig.position.y = waveHeight(glimpse.fig.position.x, glimpse.fig.position.z, waveT, rt.seaWave);   // the diver stands ON the swell

  // ---- world
  const first = world.islands.size === 0;
  world.update(ship.pos.x, ship.pos.z, rt.dark, first ? 200 : 2);
  const lp = abyss.lightPhase;
  world.setLit(lp === 'stare' || glimpse.k > 0.5 ? true : lp === 'dead' ? false : tod.sunHeight < 0.12 || weather.darkness > 0.6);
  world.stare = lp === 'stare' || glimpse.k > 0.5 ? ship.pos : null;
  namedTick();
  havenTick(dt);   // the fog harbour: neglect, and Hesper's light dimming or burning true (systems/foghaven.js)
  world.week = { wd: weekday(), market: isMarketDay(), lantern: isLanternNight() }; world.growthOf = (id) => { const [cx, cz] = id.split(',').map(Number), hd = world.desc(cx, cz); return hd ? Math.max(0, plentyLevel(hd)) : growthOf(id); }; world.plentyOf = plentyLevel; world.eventOf = eventOf; world.tradeOf = tradeOn; world.fedOf = fedOf; world.landedOf = (id) => landedAt(state, id); world.lifeDoneOf = (id) => life.arcDone(state, id); world.tide = waterAt();   // the harbour's state (systems/harbours.js)
  { // a storm front every sixth afternoon (after chapter III), warned by a red sky the evening before; and the sector's own weather
    const h = state.time * 24, fd = state.dayN % 6 === 5 && unlocked(state, 'passengers'), fa = state.dayN % 6 === 4 && unlocked(state, 'passengers');
    weather.front = fd ? smoothstep(12, 16, h) * (1 - smoothstep(19, 22, h)) * (0.55 + 0.45 * rt.dread) : 0;
    weather.frontAhead = fa && h >= 15 ? 1 : 0;
    const fac = sectorAt(ship.pos.x, ship.pos.z, state.seed).faction.id;
    const R = { reef: [1.3, 1.5, 0.9], lantern: [0.9, 0.8, 1.5], drowned: [1, 1.1, 1.4], free: [1.1, 0.8, 0.8] }[fac] || [1, 1, 1];
    const tn = tone(); weather.region.rain = R[0] * tn.rain; weather.region.storm = R[1] * tn.storm; weather.region.fog = R[2] * tn.fog;   // the last throw's colour, a chapter long (systems/hutmove.js)
    if (fa && h >= 17 && laterOK() && !eventQuiet() && !state.hints['front:' + state.dayN]) { state.hints['front:' + state.dayN] = true; if (!state.hints.frontSeen) { state.hints.frontSeen = true; objectives.mate.say('That red in the west... a front is coming in tomorrow afternoon, Captain. I would be in a harbour by then.'); } }
  }
  { // the sea: it grows unruly with distance (dread) and storms, but only slowly, as real water does; and lighter and shallower near islands
    const target = window.__waterLock && window.__waterLock.rough != null ? window.__waterLock.rough : clamp(0.85 * smoothstep(0.28, 0.82, rt.dread) + 1.1 * weather.heavy + 0.05 * weather.rain, 0, 1);   // light rain leaves the water quiet; a storm whips it up
    rt.waterRough = rt.waterRough < 0 ? target : rt.waterRough + (target - rt.waterRough) * (1 - Math.exp(-Math.min(vdt, 0.5) / (25 - 13 * (weather.heavy || 0))));
    WATER.rough = rt.waterRough; U.uRough.value = rt.waterRough;
    const near = []; for (const isl of world.islands.values()) { if (isl.gone) continue; const d = isl.desc, dd = Math.hypot(d.x - ship.pos.x, d.z - ship.pos.z); if (dd < 500) near.push([d.x, d.z, d.r, dd]); }
    near.sort((a, b) => a[3] - b[3]); near.length = Math.min(near.length, NISL - 10);   // the islands first; up to ten shelves of shallow water after them (systems/shallows.js)
    for (const s of shelvesNear(ship.pos.x, ship.pos.z, 420).sort((a, b) => a[3] - b[3]).slice(0, NISL - near.length)) near.push(s);
    WATER.isl = near.filter((n) => Math.abs(n[2]) > 3);
    WATER.pit = state.seed === NAMED_SEED && Math.hypot(ship.pos.x - RIB_POOL.x, ship.pos.z - RIB_POOL.z) < 700 ? RIB_POOL : null;   // the Ribcage Atoll's black pool
    U.uPit.value.set(RIB_POOL.x, RIB_POOL.z, RIB_POOL.r, WATER.pit ? 1 : 0);
    for (let i = 0; i < NISL; i++) { const n = near[i]; U.uIsl.value[i].set(n ? n[0] : 1e6, n ? n[1] : 1e6, n ? n[2] : 0); }
  }
  hutTick(dt, told); homeChange();   // the hut comes and goes (systems/hutmove.js); what is different at home (systems/homecoming.js)
  world.gctx = { dread: rt.dread, calm: weather.calm > 0.5, still: weather.storm < 0.3, up: state.upgrades, seen: state.story.seen || {}, lvl: clueLevels(state), d3: tableOpen(state), end: tableGctx(), seat: seatStep, place: placeOpen, wants: placeWants, mend: mendStage, ship: { x: ship.pos.x, z: ship.pos.z } };   // what the places' state props read (ART_SPEC 8)
  { // in the bank, what lies past the fog is not drawn at all: lamps and beams ignore fog, and a lit window would show the way out
    const hide = (places.bankFog || 0) > 0.45, reach = stage.fogFar + 25;
    for (const isl of world.islands.values()) { const d = isl.desc; isl.group.visible = !isl.gone && (!hide || Math.hypot(d.x - ship.pos.x, d.z - ship.pos.z) - (d.r || 0) < reach); }   // isl.gone: swallowed by the Edge's hole
    for (const s of traffic.ships) if (s.root) s.root.visible = !inEdgeHole(s.x, s.z) && (!hide || Math.hypot(s.x - ship.pos.x, s.z - ship.pos.z) < reach);
  }
  world.tick(rt.animT, tod);
  places.labelsTick(camera, ship, 1, state.discovered, window.innerWidth, window.innerHeight, rt.glass > 0.6 /* no names on the water when sailing past (owner 2026-11-18); through the glass, what it looks like (systems/seacraft.js) */, { fogFar: scene.fog.far, table: tableOpen(state) });   // far labels: ?, what it looks like, its name; fade with the fog
  ship.place(vdt, waveT, stage.wave, rt.dark, tod.night);
  if (DEV) sinkTick(vdt, waveT, stage);   // the rolling record for F2 (systems/sinkcapture.js)
  moonTick(dt);   // the moon's round and her eclipses (systems/moon.js)
  voyageTick(dt); newsTick(dt);   // what you know of each harbour, as you last saw it (systems/news.js)
  gearTick(vdt, waveT, stage.wave);   // the bell and the boat on the Gull, the boat on the water (systems/gearplay.js)
  if (rt.anchorBit) { rt.anchorBit = false; fauna.splash(ship.pos.x + Math.sin(ship.heading) * 3.2, ship.pos.z - Math.cos(ship.heading) * 3.2, stage.wave, waveT, 1.1); }   // the anchor bites: a ring of foam at the bow
  secrets.update(vdt, waveT, { ship, time: state.time, dayN: state.dayN, tide: -1, wave: stage.wave, light: Math.min(1, 0.25 + stage.light * 0.9), dread: rt.dread, collected: state.collected, windX: Math.sin(wind.dir), windZ: -Math.cos(wind.dir), heading: ship.heading, fogFar: scene.fog.far });
  if (islandSigns) islandSigns.update(vdt, waveT, { ship, dayN: state.dayN, dread: rt.dread, light: Math.min(1, 0.25 + stage.light * 0.9), windX: Math.sin(wind.dir), windZ: -Math.cos(wind.dir) });
  { const dr = ship.drift, ds = dr && !rt.anchorAt ? Math.hypot(dr.x, dr.z) : 0, drifting = ds > 0.25 && ship.speed < 0.6;   // drifting on a current, sails in: a faint wake the way she goes
    shipWake.update(vdt, waveT, stage.wave, drifting ? { pos: ship.pos, heading: Math.atan2(dr.x, -dr.z), speed: ds * 1.6, max: 11 } : { pos: ship.pos, heading: ship.heading, speed: ship.rowing ? ship.speed * 0.6 : ship.speed, max: 11, push: ship.bow ? ship.bow.push : 0 }, Math.min(1, 0.25 + stage.light * 0.9));
    seaFoam.update(vdt, waveT, stage.wave, ship, world, traffic, rt.dread);   // empties itself when the ship has jumped (a teleport, a reload)
    bowSpray.update(vdt, waveT, stage.wave, ship, camera, Math.min(1, 0.25 + stage.light * 0.9), { x: Math.sin(wind.dir) * Math.min(1, windNow.strength), z: -Math.cos(wind.dir) * Math.min(1, windNow.strength) });
    rt.driftT = drifting ? (rt.driftT || 0) + dt : 0;
    if (rt.driftT > 4) {
      rt.creakT = (rt.creakT || 0) - dt;
      if (rt.creakT <= 0) { rt.creakT = 7 + Math.random() * 6; audio.play('bump', { vol: 0.1, rate: 0.55 }); }   // the hull creaks as the water turns her
      if (!state.story.driftTold && !objectives.mate.busy) { state.story.driftTold = true; objectives.mate.say('The current has her, Captain. Sails up, or she goes where the water goes.'); }
    } }
  const lifeCtx = { reef: (x, z) => weather.fronts.reef(x, z), light: Math.min(1, 0.25 + stage.light * 0.9), freeze: glimpse.k > 0.3 ? 0 : null, ship, dread: rt.dread, wave: stage.wave, audio, wind: windNow, stage, tod, faction: sec.faction.id, quiet: caysQuiet(rt.lullK), sched: { wd: weekday(), hour: state.time * 24, dayN: state.dayN, dread: rt.dread, landed: (id) => landedAt(state, id) } };
  if (live) { state.stats.dist += ship.speed * dt; if (ship.rowing) state.stats.rowed = (state.stats.rowed || 0) + ship.speed * dt; }
  { const cg = objectives.current; if (cg && cg.id === 'calm' && state.goals.started) weather.calmHold = Math.max(weather.calmHold, 8); }   // the calm lasts until you have rowed and fished
  windfx.update(vdt, rt.animT, windNow.dir, windNow.strength, ship.pos, tod.night, Math.min(1, weather.rain * 1.5), stage.fogNear, stage.fogFar);
  fishing.update(dt, waveT, { wave: stage.wave, dread: rt.dread, night: tod.night, env: fishing.active ? fishEnv() : null });   // the water is read only while a line is out
  setDieWear(clamp(state.dayN / 12 + rt.dread * 0.6, 0, 1));
  combat.update(dt, waveT, { ship, traffic, wave: stage.wave, onHitEnemy, onHitPlayer: playerHit, fire: fireCannons });
  dangerTick(dt); followerTick(dt);   // fire on deck, boarders; the follower in the deep (systems/danger.js)
  charterTick();   // the Charter Road's buoys, once all four charters are held (systems/charter.js)
  econTick(state, dt);
  { const pork = life.meal(state) === 'pork'; if (live && rt.tNow - rt.lastHit > 12 && (weather.storm < 0.3 || pork) && state.hp < ship.mods.maxHp) state.hp = Math.min(ship.mods.maxHp, state.hp + dt * (pork ? 2 : 1)); }   // no mending in a storm
  { // while Perrin's letter is being read about, Mara stays on screen even ashore or in the log: she is the tutorial
    const st = state.story, on = st.riddleLine === 'wait' || st.noteLine === 'wait' || (st.mateTail && objectives.mate.busy);
    if (!(st.riddleLine === 'wait' || st.noteLine === 'wait') && !objectives.mate.busy) st.mateTail = false; else if (st.riddleLine === 'done' || st.noteLine === 'done') st.mateTail = true;
    objectives.mate.pin = st.riddleLine === 'wait' || st.noteLine === 'wait';
    document.body.classList.toggle('onb-mate', !!on && !!rt.modal);
    if (rt.modal && on) objectives.mate.update(rawDt);
  }
  objectives.update(dt, rt.glitchT > 0 ? rt.preGlitch : sightReal(rt.dread));   // the hut's flash is not real water: Mara does not react to it
  if (live && !state.passenger && rt.dread > 0.2 && rt.dread < 0.7 && ship.speed > 1) {   // Mara muses on quiet stretches
    rt.musingT -= dt;
    if (rt.musingT <= 0 && !objectives.mate.busy && !eventQuiet()) { rt.musingT = 240 + Math.random() * 200; const m = MUSINGS.filter((x) => !state.hints['muse:' + x] && (!/bell back home/.test(x) || (state.story.maraMem || 0) >= 1)); /* the bell musing waits until she has remembered the bell */ if (m.length) { const l = m[Math.floor(Math.random() * m.length)]; state.hints['muse:' + l] = true; objectives.mate.say(l); } }
  }
  if (live && state.passenger && ship.speed > 1) passengerTalk(state.passenger, dt, { mate: objectives.mate, world, ship, state, dread: rt.dread, storm: weather.storm, hutWord: passengerWord });
  if (live) {
    if (tod.night > 0.35 || tod.twilight > 0.6) objectives.remark('dusk');
    if (weather.storm > 0.4) objectives.remark('storm'); else if (weather.rain > 0.4) objectives.remark('rain'); else if (weather.fog > 0.5) objectives.remark('fog');
    for (const [k, v] of [['stage2', 0.25], ['stage3', 0.5], ['stage4', 0.75], ['stage5', 0.95]]) if (rt.dread >= v) objectives.remark(k === 'stage5' && (state.story.maraMem || 0) >= 3 ? 'stage5b' : k, rt.dread);
    if (traffic.ships.some((x) => x.hostile && x.engaged)) { objectives.remark('raider'); if (!state.hints.raiderKey) { state.hints.raiderKey = 1; setHelp('Space fires the cannons'); setTimeout(() => { if (rt.helpMode === 'tip') setHelp(''); }, 6000); } }   // the key on the help strip, not in Mara's voice
  }
  fauna.quiet = !laterOK();
  fauna.update(vdt, waveT, lifeCtx); drift.update(vdt, waveT, lifeCtx);
  threads.update(vdt, ship, laterOK(), waveT, lifeCtx.wave, (txt) => { if (!objectives.mate.busy && !eventQuiet()) objectives.mate.say(txt); });
  for (const k of ['_pet', '_pet2']) if (window.__game[k]) window.__game[k].update(vdt);
  for (const c of Object.values(companions)) { c.m.g.visible = c.fly > 0 || rt.dread < 0.6; if (c.m.g.visible) c.update(vdt); }
  traffic.distressOK = laterOK();   // a boat in distress may appear (systems/tow.js)
  if (live) shippingTick(dt, waveT, lifeCtx);   // the named merchants and the raids out of sight (systems/shipping.js)
  traffic.update(dt, waveT, lifeCtx);
  if (live) ghosts.update(dt, waveT, { ship, wave: stage.wave, fog: weather.fog, storm: weather.storm });   // the ghost ships (ghostships.js)
  if (rt.started) farIsle.update(dt, { ship, fogFar: stage.fogFar, hide: !!rt.edge || glimpse.k > 0.01 });   // the isle that is never reached (farisle.js)
  if (live) wonders.update(dt, { ship, fogFar: stage.fogFar, waveT, wave: stage.wave, hide: !!rt.edge || glimpse.k > 0.01 });   // src/wonders/
  crewTick(dt);   // the raider crews (systems/raiders.js)
  signalTick(dt);   // a named ship signals from far off, and some will be answered (systems/hailsignal.js)
  callTick(dt);   // a passing ship calls out: one thing, one press (systems/calls.js)
  ownYardTick();   // your own yard on its isle (systems/ownyard.js)
  gatherTick(dt, waveT);   // the flocks, trees and ore ashore (systems/gather.js)
  crewLifeTick(vdt, ship, weather.storm);   // the hands on deck: mend, fish, sleep, argue, huddle (systems/crewlife.js)
  workshopsTick();   // the still shed at Tama and the bench at Haven Hesk, once built (workshops.js)
  harboursTick();   // a blockade lifts when her raider is gone (systems/harbours.js)
  deepTick(dt);   // green water, the boat swamped, the hull worked in the deepest storms (systems/deepseas.js)
  if (live) raceTick(dt, { world, traffic, ship, sched: lifeCtx.sched, ok: laterOK(), wind: windNow });   // the Sunday race (systems/race.js)
  homeMarks.update(waveT, { ship, hour: state.time * 24, wave: stage.wave, dread: rt.dread });   // the fishers' marks in Home Sound (systems/homemarks.js)
  if (live) reefTick(dt);   // the Reef: coral, the shoals that move at dawn, storm wrecks (systems/reef.js)
  if (live) drownedTick(dt, waveT, stage.wave);   // the Drowned: the shoal belt that opens at low water (systems/drowned.js)
  if (live) lanternTick(dt);   // the Lantern Guild: every light its rhythm, the keeper's supper (systems/lantern.js)
  { const ni = world.nearest(ship.pos.x, ship.pos.z, 90, ['harbour']); if (ni && inLane(ni.desc, ship.pos.x, ship.pos.z, shoreR)) { rt.lane = { id: ni.desc.id, t: rt.tNow }; if (laterOK() && !eventQuiet() && !objectives.mate.busy) laneOars(ship.rowing, (l) => objectives.mate.say(l)); } }   // the Crown's buoyed lanes (regions.js); rowing up one (systems/crown.js)
  sea.update(dt, waveT, lifeCtx);

  // ---- global shader state
  scene.fog.color.copy(stage.fog); scene.fog.near = stage.fogNear; scene.fog.far = stage.fogFar;
  edgeFog(scene.fog);   // the Edge: the water to the lip stays clear; white mist at the ends of the stretch (systems/edge.js)
  mistMat.color.copy(stage.fog).lerp(WHITE_MIST, 0.25);   // the sea mist round the foot of deep places
  U.uDread.value = rt.dread; U.uTime.value = waveT;
  if (window.__waterLock) { const wl = window.__waterLock; if (wl.t != null) U.uTime.value = Math.floor(wl.t * 12) / 12; if (wl.rough != null) { rt.waterRough = wl.rough; U.uRough.value = WATER.rough = wl.rough; } }   // dev: water previews (docs/concept/water)
  U.uLight.value = stage.light; U.uWave.value = stage.wave; U.uWindDir.value.set(Math.sin(wind.dir), -Math.cos(wind.dir)); U.uRain.value = weather.rain || 0;   // (this sat inside the comment above since 21 Oct: night light and wave height never reached the shaders)
  U.uDeep.value.copy(stage.deep); U.uShallow.value.copy(stage.shallow);
  if (threads.worldTint > 0.001) { U.uDeep.value.lerp(COLOUR_DEEP, threads.worldTint); U.uShallow.value.lerp(COLOUR_SHALLOW, threads.worldTint * 0.8); scene.fog.color.lerp(COLOUR_SHALLOW, threads.worldTint * 0.25); }   // a sea that is slowly losing a hue
  U.uSnap.value.set(post.internal.w * 0.5 * stage.snap, post.internal.h * 0.5 * stage.snap);
  mats.shallow.color.copy(stage.shallow).lerp(C_WHITE, 0.25);
  mats.foam.color.set(0xffffff).lerp(stage.skyHorizon, 0.25);
  mats.foam.opacity = 0.55 + 0.25 * Math.sin(rt.animT * 1.8);
  mats.beam.color.set('#ffe080').lerp(C_BEAM_DREAD, smoothstep(0.5, 0.8, rt.dread));
  mats.beam.uniforms.uOp.value = 0.55 * smoothstep(0.35, 0.8, tod.night) * (1 - 0.6 * Math.min(1, weather.fog || 0)); mats.beam.visible = mats.beam.uniforms.uOp.value > 0.01;   // not drawn by day
  mats.beam.uniforms.uTime.value = rt.tNow;   // only at night; thick fog swallows it
  mats.wake.color.set(0xffffff).lerp(C_WAKE_NIGHT, tod.night * 0.9).lerp(C_WAKE_DREAD, tod.night * smoothstep(0.55, 0.9, rt.dread) * 0.8);
  sky.update(window.__waterLock ? 0 : dt, camera, stage, wind.dir, tod, { night: nightKey(), cover: Math.max(weather.cloud || 0, weather.rain || 0, weather.storm || 0, (places.bankFog || 0) * 1.1), sun2: abyss.sun2, green: rt.greenK || 0, storm: weather.heavy || 0, stormWall: Math.max(weather.frontAhead || 0, (weather.stormAhead || 0) * 0.9, (weather.storm || 0) * 0.7, weather.fronts.wallK), stormDir: weather.fronts.wallDir });
  if (litAt() < 0.04 && !(rt.eclipse && rt.eclipse.kind === 'solar')) sky.moon.visible = false;   // a new moon: no moon in the sky (an eclipse's dark night keeps her: she goes copper)
  ocean.material.opacity = 1 - 0.7 * abyss.seeThrough;
  if (abyss.seeThrough > 0) { U.uDeep.value.lerp(GLASS, 0.8 * abyss.seeThrough); U.uShallow.value.lerp(GLASS, 0.7 * abyss.seeThrough); }
  ocean.update(camera.position.x, camera.position.z);

  // ---- camera
  updateCamera(rawDt, live, ashore);

  // ---- discovery / interaction / dig
  // first sight of an island you have never charted: a moment of "land ho!"
  if (live && rt.tNow - rt.lastSighting > 1) {
    rt.lastSighting = rt.tNow;
    const seen = world.nearest(ship.pos.x, ship.pos.z, 150);
    if (seen && !state.discovered[seen.desc.id] && !sighted.has(seen.desc.id)) { sighted.add(seen.desc.id); landHo(seen.desc); }
  }
  if (live && laterOK() && rt.tNow - rt.lhT > 0.8) { rt.lhT = rt.tNow; lighthouseTidbit(); }
  const nearAny = world.nearest(ship.pos.x, ship.pos.z, 30);
  if (nearAny) {
    if (live) discover(nearAny);
    rt.lastNear = nearAny;
  } else rt.lastNear = null;
  const placeTxt = rt.lastNear ? rt.lastNear.desc.name : sec.name;
  const placeOut = abyss.hud('place', placeTxt);
  const placeKey = placeOut + (rt.lastNear ? '' : sec.faction.id); if (placeKey !== rt.placeShown) { rt.placeShown = placeKey; $('placeline').innerHTML = ''; const sp = document.createElement('span'); sp.textContent = placeOut; $('placeline').appendChild(sp); if (!rt.lastNear) { const f = document.createElement('i'); f.className = 'wflag'; f.style.setProperty('--fc', sec.faction.color); $('placeline').prepend(f); } }

  const tgt = rt.tg;
  if (rt.dig && live) {
    if (rt.dig.key !== 'dev-dig' && (!tgt || tgt.key !== rt.dig.key)) { rt.dig = null; digGame.cancel(); }
    else if (rt.dig.mini) { digGame.update(dt); digLeaveTick(keys.has('KeyE')); }
    else {
      rt.dig.t += dt; if (rt.dig.tick) rt.dig.tick(rt.dig);
      promptFill.style.width = `${Math.min(100, (rt.dig.t / rt.dig.need) * 100)}%`;
      if (rt.dig.t >= rt.dig.need) { const done = rt.dig.done; rt.dig = null; done(); }
    }
  }
  if (tgt && live) {
    promptEl.style.display = 'block';
    if (rt.dig) { promptTxt.textContent = rt.dig.label || 'Digging...'; promptBar.style.display = rt.dig.mini && !rt.digLeave ? 'none' : 'block'; }
    else if (rt.digFix > rt.tNow && tgt.kind === 'treasure') { promptBar.style.display = 'none'; promptTxt.textContent = rt.digFixWhy === 'tide' ? 'The sand is draining. Wait a little...' : rt.digFixWhy === 'mud' || rt.digFixWhy === 'leave' ? 'Scraping the shovels clean...' : 'Fetching the spare shovel...'; }
    else {
      promptBar.style.display = 'none';
      promptTxt.textContent = tgt.prompt ? tgt.prompt : tgt.kind === 'thread' ? tgt.th.prompt : tgt.kind === 'spring' ? '[E] Look into the water' : tgt.kind === 'cave' ? '[E] Look into the cave' : tgt.kind === 'sighting' ? `[E] ${tgt.s.label}` : tgt.kind === 'harbourfar' ? 'Sail to the pier to go ashore' : tgt.kind === 'hut' ? '[E] Knock on the dark hut' : tgt.kind === 'harbour' ? `[E] Visit ${tgt.isl.desc.name}`
        : tgt.kind === 'treasure' ? (tgt.isl.dug ? 'Already plundered' : !state.riddles[tgt.isl.desc.id] ? '[E] Study the ancient arch inscription' : '[E] Dig on this shore')
        : tgt.kind === 'landmark' ? `[E] Go ashore on ${tgt.isl.desc.name}`
        : tgt.kind === 'secret' ? (ship.speed > 0.6 ? '' : `[E] ${tgt.sc.label}`)
        : tgt.kind === 'relight' ? `[E] Light the lamp (${RELIGHT_OIL} oil)` : tgt.kind === 'patch' ? `[E] Patch the torn sail (${state.patchKits} ${state.patchKits === 1 ? 'kit' : 'kits'})`
        : tgt.kind === 'fruit' ? (state.harvest[tgt.isl.desc.id] != null && state.harvest[tgt.isl.desc.id] >= state.dayN ? 'Picked clean for today' : `[E] Pick ${plural(fruitName(fruitOf(tgt.isl.desc), tgt.isl.desc.dread), 2)}`)
        : tgt.kind === 'ship' ? (tgt.s.special === 'distress' ? '[E] Take the boat in distress in tow' : tgt.s.mode === 'derelict' ? `[E] Board the drifting ${KINDS[tgt.s.kind].label}` : tgt.s.mode === 'ghost' ? '[E] Hail the pale ship' : `[E] Answer the ${tgt.s.name.replace(/^The /, '')}`)
        : '[E] Salvage the wreck';
      if (tgt.kind === 'secret' && ship.speed > 0.6) promptEl.style.display = 'none';
      if (rt.heave) promptTxt.textContent = 'Dropping anchor...';
      else if (bubbleHas(tgt)) promptEl.style.display = 'none';   // her bubble says it
    }
  } else promptEl.style.display = 'none';

  // ---- HUD
  setText($('clocktxt'), abyss.hud('clock', tod.clock)); setText($('clockday'), WEEK[weekday()].slice(0, 3));   // the weekday beside the clock, shown on hover or under a menu
  $('abyssTag').style.display = abyss.solo ? 'block' : 'none';
  if (abyss.solo) $('abyssTag').textContent = `Testing: ${EFFECTS.find((f) => f.id === abyss.solo).name}  \u00b7  0 = stop`;
  updateTracker();
  mixer.update(); slipTick(performance.now() / 1000);   // a menu's words come out wrong for a moment (ui/between.js)
  if (studio) studio.update(rawDt, soundSituation());
  $('clockicon').className = `ico ${skySign()}`;   // a weather sign: sun, moon, dawn, dusk, cloud, rain, storm, fog (owner 2026-11-18)
  U.uTide.value = waterAt();   // the wet band on shores and pilings (psx.js): as it always is, lower on a low-water night
  setWidth($('sailfill'), ship.trim * 100);
  $('sailbar').classList.toggle('torn', state.sailsTorn); $('sailbar').classList.toggle('strain', rt.sailStrain > SAIL_LIMIT * 0.35);
  drawCompass(wind, ship.heading);
  onbTick();
  if (onbAll() && rt.tNow > 18 && rt.helpMode !== 'full') helpEl.style.opacity = '0';
  if (rt.modal === 'harbour') { setText($('hbGold'), state.gold); setText($('hbPurse'), `${state.gold} gold`); }
  bubbleTick(rawDt);   // the speech bubble of a ship that calls (ui/hailbubble.js)
  quayTick(); placesTick(rawDt);   // a harbour whose island is the menu (ui/harbourplaces.js)
  if (rt.modal === 'hut') hut.update(rawDt);
  if (rt.modal === 'ship') { setText($('shGold'), state.gold); }
  if (debugEl.style.display === 'block') debugEl.textContent = `tris ${renderer.info.render.triangles} calls ${renderer.info.render.calls}  dread ${rt.dread.toFixed(2)} stage ${stage.index + 1} ${rt.forced !== null ? '(forced)' : '(auto)'}  time ${tod.clock}  pos ${ship.pos.x | 0},${ship.pos.z | 0}  spd ${ship.speed.toFixed(1)}  islands ${world.islands.size}${econLine()}`;

  { // the hull is five planks: each one is a fifth of its strength; a damaged plank drains, so every hit shows
    const frac = Math.max(0, state.hp / ship.mods.maxHp), key = Math.round(frac * 100);
    if (key !== rt.hullShown) {
      const hit = rt.hullShown > key; rt.hullShown = key;
      $('hptxt').innerHTML = `<span class="hp5${hit ? ' hurt' : ''}">${[0, 1, 2, 3, 4].map((i) => { const f = clamp(frac * 5 - i, 0, 1); return f >= 0.999 ? '<i class="on"></i>' : f <= 0.001 ? '<i class="off"></i>' : `<i class="part" style="--f:${Math.round(f * 100)}%"></i>`; }).join('')}</span>`;
      $('hpfill').parentNode.style.display = 'none';
    }
  }
  { const ch = state.story.shot === 'chain'; setText($('ammonum'), ch ? (state.story.chain || 0) : state.ammo); const ic = $('ammotxt').querySelector('.pxi'); if (ic) ic.className = 'pxi ' + (ch ? 'chain' : 'shot'); }   // the loaded shot: round or chain (combat.js)   // the number only: the ball is a pixel glyph, and the name tag nameMeter hangs on #ammotxt survives
  document.body.classList.toggle('nooil', !oilOn());
  if (oilOn() && rt.started && !rt.modal && !sightUp()) nameOnce('oil', $('oilrow'), 'Lamp oil');
  { const f = state.oil / oilCap(state.upgrades); setWidth($('oilfill'), f * 100); $('oilrow').classList.toggle('low', f < 0.25); }
  { const can = unlocked(state, 'cannons'); traffic.noRaiders = !can; document.body.classList.toggle('nocannons', !can); if (can && rt.started && !rt.modal) nameOnce('ammo', $('ammotxt'), 'Cannonballs'); }
  setWidth($('reloadfill'), 100 - Math.min(100, (combat.reload / ship.mods.reload) * 100));
  const tgtE = combat.target(ship, traffic, 110);
  const eb = $('ebar');
  if (tgtE && live) {
    _v.set(tgtE.x, 5 * KINDS[tgtE.kind].scale + 3, tgtE.z).project(camera);
    if (_v.z < 1) { eb.style.display = 'block'; eb.style.left = `${Math.max(230, Math.min(window.innerWidth - 230, (_v.x * 0.5 + 0.5) * window.innerWidth))}px`; eb.style.top = `${Math.max(150, (-_v.y * 0.5 + 0.5) * window.innerHeight)}px`; /* kept clear of the HUD columns (audit) */ $('ename').textContent = tgtE.name; $('efill').style.width = `${Math.max(0, (tgtE.hp / tgtE.maxHp) * 100)}%`; } else eb.style.display = 'none';
  } else eb.style.display = 'none';
  audio.setLoop('coast', coastLevel(ashore, tod.night));
  audio.setLoop('forest', forestLevel(ashore) * 0.3);   // ashore on a forest island: very quietly under everything
  if (ashore) audio.setLoop('gulls', gullLevel(tod.night) * 0.3 * 0.9);   // moored: the colony is a background murmur, not a racket
  audio.hutUpdate(rawDt, hutMusicTarget());   // the hut's theme, first visit only
  audio.tavernUpdate(rawDt, (rt.modal === 'pig' || (rt.modal === 'harbour' && rt.hbTab === 'tavern') ? 1 : ashore ? 0.35 : 0) * (rt.harbourIsl ? feelOf(rt.harbourIsl.desc).music : 1));   // a dying harbour's tavern is quiet, then silent; a thriving one louder (systems/harbours.js)   // tavern music through the wall
  if (live) {
    audio.update(dt, { dread: sightReal(rt.dread), fog: Math.max(weather.fog || 0, places.fog || 0, rt.gateFog || 0), speed: ship.speed / 11, night: tod.night, freecays: freeCaysNow(), players: playersEar(ship), lull: rt.lullK || 0, guitar: rt.guitarK, steer: tunePan(ship.heading, rt.tuneWay), wind: wind.strength, rain: weather.rain, storm: weather.storm, gulls: gullLevel(tod.night),
      quests: state.goals.i, open: openSea(), battle: inBattle(), hush: megaHush() });
  } else if (rt.titleScene) {   // the title: the band of the bright sea, calm and open
    audio.update(rawDt, { dread: 0, speed: 0.2, night: tod.night, freecays: 0, players: null, lull: 0, wind: 0.5, rain: 0, storm: 0, gulls: 0.3, quests: 6, open: 1, battle: false });
    const hour = Math.floor(state.time * 24);
    if (hour !== rt.lastHour) { rt.lastHour = hour; if (world.nearest(ship.pos.x, ship.pos.z, 80, ['harbour'])) audio.play('hourbell', { vol: 0.6 }); }   // unlisted, so silent
  }

  // ---- save (every few seconds, and at once when a quest is finished or you dock; those two also show the little ship)
  if (rt.tNow - rt.lastSave > 4) saveNow();

  // ---- render
  const pu = post.material.uniforms;
  pu.uDread.value = rt.dread; pu.uWobble.value = settings.comfort.wobble ? 1 : 0; pu.uTime.value = rt.tNow; pu.uSat.value = stage.sat; pu.uVig.value = stage.vig;
  pu.uDither.value = stage.dither; pu.uTint.value.copy(stage.tint);
  if (rt.modal === 'local' && localGames.view) localGames.render(post); else { sightRender(renderer, camera); post.render(scene, camera); }   // a tavern game shows its own little 3D scene
  if (rt.onRendered) rt.onRendered(renderer.domElement);   // the ending cards take the picture here, before the buffer is cleared (endcards.js)
}

// handy for tests / screenshots
$('oilrow').addEventListener('pointerdown', (e) => { if (rt.started && !rt.modal) { toggleLamp(); e.preventDefault(); } });
$('oilrow').classList.toggle('off', !!state.story.lampOff);
installGamepad(() => {});
installInput(() => { if (rt.helpMode === 'full' || rt.helpMode === 'legacy') helpEl.innerHTML = helpText(rt.helpMode === 'full'); });
setStandingMark((s, p) => standingMarkFn(sectorAt(s.x, s.z, state.seed).faction.id, p));   // mercy and hunting count in the water's name (systems/standing.js)
window.__game = { crewLife: crewLifeDebug, deepUse: deepUseState, calls: { pickCall, startCall }, bowSpray, shipWake, ghosts, farIsle, wonders, fogHaven: havenDebug, charter: charterDebug, fauna, leaderDesc, offLine, wallPass, ribsLull, secrets, regionWeights, lowWater: () => lowWater(), lostState: () => ({ lostK: rt.lostK, gateLost: rt.gateLost, placesLost: places.lost, heading: ship.heading, trim: ship.trim }), places, seaplay, glimpse, fishing, sails: () => ({ torn: state.sailsTorn, kits: state.patchKits, strain: rt.sailStrain }), oilState: () => ({ oil: state.oil, lampOut: rt.lampOut }),
  readArch, partnerOf, maraMood, windfx, logbook, econ,
  mend: (id, place, stage) => { const [x, z] = id.split(',').map(Number); devMend(world.desc(x, z), place, stage); },
  life, localGames, openHarbour(id, tab = 'board') { const isl = [...world.islands.values()].find((i) => i.desc.id === id); if (!isl) return false; closeModal(true); rt.harbourIsl = isl; rt.hbTab = tab; frameVillage(isl.desc); openModal('harbour'); if (tab !== 'board') openPlace(tab); return true; }, renderHarbour: () => renderHarbour(),
  audio, abyss,
  objectives, perrinNote, gateRadius: () => gateRadius(state, true), trackTarget: () => trackTarget(), digGame,
  sight: sightDebug, stopSight, hutTheme: () => hutMusicTarget(),
  openCard, openTable, edge: () => startEdge(ship, $('fade')), sighting, spawnSight: (id) => { if (LOST_CARDS[id]) return sighting.spawn(LOST_CARDS[id], ship, world, 38, 0.35); return EVENTS[id] ? sighting.spawn(eventCard(id), ship, world) : false; },   // the sea's events (seaevents.js)
  weather,
  setDread(v) { rt.forced = v; rt.dread = v; },
  get dread() { return rt.dread; },
  setTime(t) { state.time = t; },
  setCam(p, z) { if (p !== undefined) { rt.pitch = rt.pitchT = p; } if (z !== undefined) { rt.zoom = rt.zoomT = z; } },
  setOverride(o) { rt.camOverride = o; },
  /** concept (dev): cut the sea off north of z (the Edge concept); null puts it back */
  clipSea(z) { renderer.localClippingEnabled = z != null; ocean.material.clippingPlanes = z != null ? [new THREE.Plane(new THREE.Vector3(0, 0, 1), -z)] : null; ocean.material.needsUpdate = true; },
  setAshoreCam: (pos, look) => { rt.ashoreCam = { pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look) }; },   // dev: aim the harbour camera (village screenshots)
  get companions() { return companions; }, petOffer, takePet, caves, openCave, threads, addMark,
  /** concept sketch: put a cat or a gull on deck (dev only) */
  companion(kind = 'cat', slot = '_pet') { if (this[slot]) ship.root.remove(this[slot].m.g); this[slot] = kind ? new Companion(ship, kind) : null; return !!this[slot]; },
  teleport(x, z, h) { ship.pos.set(x, 0, z); ship.heading = h; rt.camHeading = h; ship.vel = null; },
  /** biome concept scenes (dev): kind 'coral' | 'rain' | 'sunken' */
  async biome(kind, x, z) {   // concepts.js is imported statically: a dynamic import here would split the bundle
    if (this._biome) scene.remove(this._biome); this._biome = buildBiome(scene, kind, x, z); return true; },
  /** the Pained Raven concept (dev): the empty ship at (x, z) heading ry */
  raven(x, z, ry = 0) { if (this._raven) scene.remove(this._raven); this._raven = buildRaven(scene, x, z, ry); return true; },
  /** design lineups for screenshots: 'villagers' or 'houses' on a raft at (x, z) */
  showcase(kind, x = 0, z = 60) {
    if (this._show) scene.remove(this._show);
    const b = new Builder(), list = kind === 'houses' ? HOUSES : VILLAGERS, gap = kind === 'houses' ? 7.5 : 1.5, n = list.length, rng = mulberry32(5);
    b.box(0, -0.6, 0, gap * n + 1, 0.8, kind === 'houses' ? 10 : 2.6, '#9a7a50', TILE.planks);
    list.forEach((k, i) => { const px = (i - (n - 1) / 2) * gap; if (kind === 'houses') houseKind(b, b, px, 0.2, 0, 0, rng, k); else villager(b, px, 0.2, 0, 0, rng, k); });
    this._show = new THREE.Mesh(b.geometry(), mats.props); this._show.position.set(x, 0.4, z); scene.add(this._show);
    return list;
  },
  /** the four house families, one row each: two houses, the tavern, the church, the bell tower, the warehouse (for screenshots) */
  async families(x = 0, z = 60, fams = ['chattel', 'gable', 'bermuda', 'stilt']) {
    if (this._show) scene.remove(this._show);
    const b = new Builder(), kinds = ['house', 'house', 'tavern', 'church', 'belltower', 'warehouse'];
    b.box(0, -0.6, 0, 9 * kinds.length + 4, 0.8, 14 * fams.length, '#9a7a50', TILE.planks);
    fams.forEach((f, r) => { const kit = harbourKit(f, 1337 + r * 71); kinds.forEach((k, i) => { const px = (i - (kinds.length - 1) / 2) * 9, pz = (r - (fams.length - 1) / 2) * 14; b.push(px, 0.2, pz); if (k === 'house') familyHouse(b, kit, px + r, pz); else familyBuilding(b, kit, k, px, pz, { bell: (A, y, s = 1) => { A.cyl(0, y - 0.75 * s, 0, 0.42 * s, 0.22 * s, 0.75 * s, 7, '#c8a040', TILE.glow, true); } }); b.pop(); }); });
    this._show = new THREE.Mesh(b.geometry(), mats.props); this._show.position.set(x, 0.4, z); scene.add(this._show); return fams;
  },
  /** the flora trial (flora.js): every new plant on a raft, the bright row in front and what is left of each in the dark mood behind;
   *  the old coconut palm and broadleaf at the left end to compare (for screenshots) */
  async flora(x = 0, z = 60) {
    if (this._show) scene.remove(this._show);
    const b = new Builder(), junk = new Builder(), rng = mulberry32(3), gap = 6.5, list = ['palm', 'broadleaf', ...FLORA_KINDS], n = list.length;
    b.box(0, -0.6, 4, gap * n + 2, 0.8, 22, '#c8b07a', TILE.sand);
    list.forEach((k, i) => {
      const px = (i - (n - 1) / 2) * gap;
      for (const [A, B, D, pz] of [[b, b, junk, 10], [b, junk, b, -2]]) {   // bright in front, dark behind
        if (k === 'palm') palm(A, B, D, px, 0.2, pz, rng, 1.0); else if (k === 'broadleaf') { if (B === b) broadleaf(A, B, px, 0.2, pz, 1.0, 1); else broadleaf(A, junk, px, 0.2, pz, 1.0, 1); }
        else FLORA[k](A, B, D, px, 0.2, pz, 1);
      }
    });
    this._show = new THREE.Mesh(b.geometry(), mats.props); this._show.position.set(x, 1.6, z); scene.add(this._show); return list;
  },
  /** the six lighthouse designs side by side on a raft (for screenshots) */
  async lighthouses(x = 0, z = 60) {
    const { lighthouse, LH_KINDS } = await import('./world.js');
    if (this._show) scene.remove(this._show);
    const b = new Builder(), ex = {};
    b.box(0, -0.6, 0, 16 * LH_KINDS.length + 4, 0.8, 14, '#9a7a50', TILE.planks);
    LH_KINDS.forEach((k, i) => { lighthouse(b, ex, (i - (LH_KINDS.length - 1) / 2) * 16, 0.2, 0, 1, null, k); b.cyl(ex.lamp.x, ex.lamp.y, ex.lamp.z, 1.0, 1.0, 1.3, 6, '#4a4450', TILE.stone, false); });   // the lantern room, as an island adds it
    this._show = new THREE.Mesh(b.geometry(), mats.props); this._show.position.set(x, 0.4, z); scene.add(this._show); return LH_KINDS;
  },
  /** size comparison: three houses with villagers in front, the ship beside them, a 1-unit ruler */
  scaleShot(x = 0, z = 60) {
    if (this._show) scene.remove(this._show);
    const b = new Builder(), rng = mulberry32(9);
    b.box(-2, -0.6, 0, 26, 0.8, 9, '#9a7a50', TILE.planks);
    houseKind(b, b, -11, 0.2, -1, 0, rng, 'cottage'); houseKind(b, b, -3.5, 0.2, -1.5, 0, rng, 'tavern'); houseKind(b, b, 4, 0.2, -1, 0, rng, 'townhouse');
    VILLAGERS.forEach((k, i) => villager(b, -12 + i * 2.6, 0.2, 3.3, 0, rng, k));
    b.box(12, -0.6, 2.5, 4, 0.8, 2, '#8a6a40', TILE.planks); villager(b, 12.6, 0.2, 2.6, Math.PI / 2, rng, 'docker'); villager(b, 11.4, 0.2, 2.2, Math.PI / 2, rng, 'fisher');   // a pier beside the ship
    for (let i = 0; i < 4; i++) b.box(-14.5, 0.2 + i, 3.3, 0.25, 1, 0.25, i % 2 ? '#ffffff' : '#d84a3c', TILE.white);   // 4-unit ruler
    this._show = new THREE.Mesh(b.geometry(), mats.props); this._show.position.set(x, 0.4, z); scene.add(this._show);
    ship.pos.set(x + 15, 0, z + 2.5); ship.heading = Math.PI / 2; ship.speed = 0; ship.trim = 1;
  },
  later: { after, pending: laterPending }, landedAt: (id) => landedAt(state, id), landThrow: () => landThrow(state, ship.pos), noonPending, ringNoon, saveNow: () => saveNow(), rt, showEnding,   // test hooks   // test hook: story delays on the game's clock
  sectorAt: (x, z) => sectorAt(x, z, state.seed), homeMarks, pennantsAt, completeJobIfHere, farLight: () => U.uFarLight.value.toArray(), raceNow, traffic, abyss, hut, ship, world, state, begin, scene, camera, renderer, wind, weather, fauna, traffic, sea, audio, fishing, combat, objectives, hurtPlayer, openModal, closeModal, refreshMods,
};
window.__game.fronts = (W) => weather.fronts.debug(W);   // the storm fronts now, or at world clock W (days): systems/fronts.js
if (DEV) window.__game.spawnCrew = spawnCrew;
if (DEV) {   // the deep places on demand (owner tests in the dev file): __game.averted(), __game.goDeep('cistern' | 'treads' | 'lintel' | 'colonnade' | 'still')
  window.__game.averted = () => avertedSpawn(true);
  window.__game.stare = stareDev;   // the once-a-game stare (systems/stare.js): 'arm' the next look, 'now', 'reset' the flag; no argument reports
  window.__game.goDeep = (k) => { const P = { cistern: [-250, -1880, 0], treads: [375, 1650, Math.PI], lintel: [2100, 220, 0], colonnade: [-1350, 555, -Math.PI / 2], still: [780, -1100, 0] }[k]; if (P) window.__game.teleport(P[0], P[1], P[2]); return !!P; };
}   // headless tests: the raider crews on demand (scripts/widow_chase.cjs)
if (DEV) initSinkCapture({ ship, camera, renderer, weather, wind, world, ocean, toast });
if (DEV) initDevStudio(window.__game,{ devQuest, devTime, setCalm, saveData });   // the Dev Studio (ui/devstudio.js)
rt.newVoyage = false;   // New voyage reloads straight into the game, no title in between
try { rt.newVoyage = sessionStorage.getItem('hoist-new') === '1'; sessionStorage.removeItem('hoist-new'); } catch (e) { /* storage blocked */ }
// New voyage reloads the page, and a reload always leaves fullscreen; the browser only allows going back in on a key press
// or click, so the first one after the reload does it
try {
  if (sessionStorage.getItem('hoist-fs') === '1') {
    sessionStorage.removeItem('hoist-fs');
    const back = () => { removeEventListener('pointerdown', back, true); removeEventListener('keydown', back, true); if (fsOk && !fsEl()) toggleFullscreen(); };
    addEventListener('pointerdown', back, true); addEventListener('keydown', back, true);
  }
} catch (e) { /* storage blocked */ }
if (params.get('autostart') || rt.newVoyage) begin(); else startTitle();
frame();
