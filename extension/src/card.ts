/**
 * Detached Standalone Card Controller (zero merchant page injection).
 */
import { initButlerView } from "./popup.js";

document.addEventListener("DOMContentLoaded", () => {
  void initButlerView("card");
});
