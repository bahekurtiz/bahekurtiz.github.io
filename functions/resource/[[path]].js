// /resource/* (e.g. /resource/video_files/….mp4?t={seek_to_start_number}) – junk URLs from spam links, never pages here → 410 Gone.
import { gone } from "../_lib/gone.js";
export const onRequest = () => gone();
