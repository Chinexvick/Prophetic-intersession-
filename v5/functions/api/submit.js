import { wrap } from "../_lib/shim.js";
import handler from "../_lib/handlers/submit.js";
export const onRequest = wrap(handler, { limit: 40000 });
