# Matt's Cool Game 1

A single-player construction and demolition sandbox built with Babylon.js. The game is a static site: open `index.html` in a browser with an internet connection, or publish the repository with GitHub Pages (Settings → Pages → deploy from the `main` branch, root folder).

## Play

- Click **Jump in**, then use **WASD** to move and move your mouse over the scene to look around. The cursor stays free for the UI. Press **U** or click **Lock mouse** to capture it; press **Esc** or **U** to release it.
- In **Build**, place wood, brick, stone, metal, and glass pieces, levers, logic-gate and latch blocks, motors, pistons, and colored lights; connect two pieces with cement, nails, glue, or welding; move or paint pieces. Click a lever to toggle it.
- Cement and glue cure in 15 seconds. Cement leaves visible blobs and a connector; glue cures to a nearly invisible bond. Bond strength varies by connection type and material, and connected pieces move as a group.
- In **Destroy**, choose a hammer, blaster, shotgun, rocket, or saw. The shotgun and rocket can destroy groups of nearby pieces.
- Jump with **Space**, crouch by holding **Ctrl**, scroll to rotate a piece before placing it, and press **R** to rotate in 45° steps. Press **Q/E** to rotate a selected contraption.
- Adjust look sensitivity and movement speed from the **?** controls panel.
- Save and load constructions as JSON files.

Babylon.js and the display fonts are loaded from public CDNs, so the game needs an internet connection. No build step or server-side code is required.
