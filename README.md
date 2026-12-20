# Tiny Worlds: Collect 5 Coins

A Pac-Man-inspired 2D maze mini-game built with plain HTML5 Canvas, CSS, and JavaScript (no libraries, no build step). Play as **Tiny**, a sprout-topped mascot, and collect 5 coins in each themed world while outsmarting patrolling ghosts.

## How to Run

1. Open `index.html` directly in any modern web browser (`file://`), **or**
2. Serve the folder with a local static server:
   ```bash
   npx serve .
   ```

## Controls

- **Move:** `Arrow Keys` or `W A S D` (or on-screen D-pad on mobile)
- **Pause / Resume:** `P` or `Esc`
- **Restart Level:** `R`
- **Mute / Unmute:** `M`

## Features

- **3 Themed 21×15 Maze Levels:** Grassland, Desert, and Starlight Night with side wrap-around tunnels.
- **Difficulty Modes:** Easy, Normal, and Hard (adjusts hearts, ghost speed, and wave timing).
- **Power-ups & Bonus Fruit:** Power Stars make ghosts edible for combo points (`200 / 400 / 800 / 1600`), Speed Boosts increase movement speed, and a bonus fruit appears mid-level.
- **Saved Progress & Best Score:** Progress and best score are saved in `localStorage`.
- **Synthesized Web Audio:** Dynamic siren loop and sound effects with persistent mute toggle.

## How the Ghost AI Works

- **Modes:** Ghosts alternate between **SCATTER** (head to their own corner) and **CHASE** (use their personality target). Grabbing a Power Star triggers **FRIGHTENED** mode (blue, flashing before recovery, random turns). Eaten ghosts enter **EATEN** mode (eyes-only) and return to the ghost house.
- **The Four Targeting Rules (`getTarget`):**
  1. **Red ("Chaser"):** Targets the player's current tile.
  2. **Pink ("Ambusher"):** Targets 4 tiles ahead of the player's facing direction.
  3. **Cyan ("Flanker"):** Takes 2 tiles ahead of the player, draws a vector from Red to that tile, and doubles it.
  4. **Orange ("Shy"):** Chases like Red when > 8 tiles away, otherwise retreats to its corner.
- **The Junction Rule (`chooseDirection`):** At the center of each tile, ghosts check non-wall, non-reverse neighbors, pick the shortest straight-line distance to their target, and break ties in the order: **Up, Left, Down, Right**.

## What I Changed or Added

- Redesigned the player into the **Tiny** mascot (`drawPlayer`) with idle breathing, walk squash-and-stretch, blinking, turn wobble, coin hop, and hit dizzy stars.
- Removed all debug overlays and HUD mode text for a clean release build.
- Added Easy/Normal/Hard difficulty, Continue/saved progress, bonus fruit, a 10-second coin hint pulse, and a `"New best!"` banner.
- Added `.gitignore`, inline SVG favicon, and release meta tags.

## Credits

Built with assistance from Google Antigravity AI.
