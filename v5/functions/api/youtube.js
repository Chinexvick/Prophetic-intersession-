import { wrap } from "../_lib/shim.js";
import handler from "../_lib/handlers/youtube.js";
export const onRequest = wrap(handler, { limit: 6000000 });
