// /player and everything under it (e.g. /player?id=66175784&stream=hd ) – junk URLs from spam links, never pages here → 410 Gone.
import { gone } from "../_lib/gone.js";
export const onRequest = () => gone();
