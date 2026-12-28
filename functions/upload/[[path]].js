// /upload and everything under it (e.g. /upload/8573182105.m3u8 ) – junk URLs from spam links, never pages here → 410 Gone.
import { gone } from "../_lib/gone.js";
export const onRequest = () => gone();
