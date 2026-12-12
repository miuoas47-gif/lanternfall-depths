// Lanternfall Depths — entrypoint (Node 22, program/v1).
// Copies the static game (index.html, game.js, style.css) into
// $MAKEFUN_OUTPUT_DIR or ./out and prints how to play.
// Deterministic: no timestamps, no randomness, byte-identical output.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "out"));
mkdirSync(outDir, { recursive: true });

for (const file of ["index.html", "game.js", "style.css"]) {
  copyFileSync(join(here, file), join(outDir, file));
}

console.log("Lanternfall Depths — a roguelike deckbuilder");
console.log("");
console.log(`Game written to: ${outDir}`);
console.log(`Open in a browser: ${join(outDir, "index.html")}`);
console.log("");
console.log("How to play:");
console.log("  You are the last lantern-keeper of a flooded spire. Climb 12 floors");
console.log("  of a branching map (fights, elites, rests, shops, events, treasure)");
console.log("  and defeat The Drowned Sun at the top.");
console.log("  - Combat: 3 Energy per turn, draw 5 cards. Click a card to play it;");
console.log("    if it needs a target, then click an enemy. Keys 1-9 play cards,");
console.log("    E ends the turn, D shows your deck, M mutes sound, Esc cancels.");
console.log("  - Enemies telegraph their next move above their heads. Block absorbs");
console.log("    damage; Vulnerable, Weak, Frail and Poison bend the math.");
console.log("  - Win fights to draft new cards (commons, uncommons, rares), upgrade");
console.log("    at rest sites, buy relics and potions, and thin your deck at shops.");
console.log("  - Add ?seed=anything to the URL for a reproducible, shareable run.");
