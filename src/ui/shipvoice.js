// What another ship says when her words matter (a demand, a named crew, an answer to what you did): in the speech box at the foot, under
// her name. No bubbles over masts (owner, 2026-12-27); an ordinary passing ship says nothing and only offers (systems/calls.js).
import { voice } from './tell.js';

export const shipSays = (s, text, dark = false) => voice(s.name, text, dark);
