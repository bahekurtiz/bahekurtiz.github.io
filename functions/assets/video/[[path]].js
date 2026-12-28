// /assets/video/* (e.g. /assets/video/8a71b880f7e1c7fe.mp4?embed=true) – junk URLs from spam links; this site has no /assets/video/ folder → 410 Gone.
// Only /assets/video/ is matched – every other /assets/ file is served as before.
import { gone } from "../../_lib/gone.js";
export const onRequest = () => gone();
