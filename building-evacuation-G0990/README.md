# Building Evacuation (G0990)

A 2D top-down emergency rescue HTML5 Canvas game (`1280×720`) where you coordinate building evacuations across 2 playable sectors while hazards spread through connected corridors.

## Features
- **2 Playable Levels**:
  - **Level 1 — Floor 3: Office Wing** (Tutorial sector, 5 civilians, 60s timer, 1 accessible exit)
  - **Level 2 — Floor 7: Server & Lab Wing** (7 civilians, 75s timer, 1 accessible exit + 1 blocked exit, competing spreading hazards)
- **Dual Control Scheme**:
  - **Keyboard**: Move the emergency responder with `WASD` or `Arrow Keys` (`Shift` to sprint) and walk near civilians to escort them to green `EXIT` zones.
  - **Mouse**: **Left-click** or **Left-drag** to select individual civilians or groups; **Right-click** (or **Shift + Right-click** to queue waypoints) to assign evacuation routes through connected corridors.
- **Dynamic Hazards & Safety**: Spreading fire and smoke hazards, wall/blocked-exit collision, route-unsafe warnings, and duplicate-evacuation prevention.
- **HUD & Audio**: Live Sector, Evacuated, Remaining, Suit Integrity, Countdown Timer, Score, Mute toggle (`🔊 Sound`), and Restart (`↻ Restart` / `R`).

## Preview & Run
1. Open `building-evacuation-G0990/index.html` directly in any modern web browser, or serve the folder with a local static server.
2. Click **START GAME (LEVEL 1)** or deploy directly into **Level 1** or **Level 2** from the Main Menu.
