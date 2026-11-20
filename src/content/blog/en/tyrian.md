---
title: "⭐ How I made the Tyrian game"
description: "Weekly progress summary for my first Unity game - Tyrian."
date: 2026-11-15
project: "Tyrian"
postType: "DevLog"
tags: ["Unity", "Game Development"]
---

Welcome to my DevLog for the Tyrian game that I made in the scope of the Game Development I course at FI MU. This document summarizes my weekly progress on the game from the beginning to the end. In total, this project took me 107 hours to create. The game was [released](https://drive.google.com/file/d/1ltnX7DHVYlzfpFXKW1vqu4-fwTjDCBVG/view?usp=sharing) on 15th November 2026 on Linux, Windows and Android.

**Disclaimer**
I created all visual assets on my own using the following tools:
- [Blender](https://www.blender.org/) -  models
- [jsfxr](https://sfxr.me/) - sound effects
- [beepbox](https://www.beepbox.co/) - music
- [Aseprite](https://www.aseprite.org/) - textures

---

### Week 01 (09/14 - 09/20)
- hours: 7
- milestone: 1

Even though I did not have much time to work on the game this week, I am quite happy with the results. I added basic spaceship movement, shooting and falling meteors. Everything went smoothly, so far. 

#### Added
- A controllable golden spaceship with constant movement speed that shoots red projectiles
- Meteor shower - brown meteors falling from the top of the screen
- Limited play area with adjustable size
- First 3 levels:
  - Level 1: bigger and slower meteors
  - Level 2: smaller and faster meteors
  - Level 3: meteors of various sizes with speed corresponding to their size

- ![week 01](/images/tyrian/week01.jpg)

---

### Week 02 (09/21 - 09/27)
- hours: 1.5

Milestone 2 was not released yet, so I did not really know what to work on this week. In the end, I added level switching for easier debuging and level indicators to show which level is currently playing.

#### Added
- Game Manager scene
- `Level switching` when pressing the `N` key
- Scalable level indicator in the top left corner of the screen

- ![week 02](/images/tyrian/week02.jpg)

---

### Week 03 (09/28 - 10/04)
- hours: 6
- milestone: 2

This week was a bit better. I added a new enemy type - alien spaceship that move in the *Space Invaders* style (constantly move from left to right and shift forward when they hit the border) and that can also shoot. I changed the color of player projectiles to green to differentiate them from enemy projectiles and to avoid confusion. Additionally, I also added some simple sound effect to make the game more lively. I did not encounter any issues so far.

#### Added
- *Space Invaders* style enemies that shoot projectiles in a straight line
- Collisions to the ship, projectiles, enemies, enemy projectiles and meteors
- Enemy factory that periodically spawns enemies up to a defined limit
- Damage and shoot sound effects managed by `SoundFXManager`

#### Changed
- Colors of ship projectiles to green
- Simplified level switching
- Replaced meteors in level 2 with enemies
- Added enemies to level 3

- ![week 03](/images/tyrian/week03.jpg)

---

### Week 04 (10/05 - 10/11)
- hours: 2.5

This week I worked on custom graphics, starting with the spaceship model. The hardest part was to remember how to use Blender after a 9 month break. I think that the model looks quite good in the end. I also moved the directional light to make the scene more interesting. Lastly, I noticed that the sound effects played only in Level 3, so I fixed it. 

#### Added
- Custom ship model

#### Changed
- Repositioned directional light in the scene

#### Fixed
- Added `SoundFXManager` to levels 1 and 2

- ![week 04](/images/tyrian/week04.jpg)

---

### Week 05 (10/12 - 10/18)
- hours: 12
- milestone: 3

This week I continued with improving the graphics by creating custom models for the meteors and enemy projectiles. It surprised me, how good the meteor model looks even though I only deformed a sphere object a little bit. Later in the week I also added health and collision damage to player, meteors and alien spaceships. If the player dies, the game shots down for now. I also added alien spaceship variants that behave the same, but differ in damage and health. Lastly, I also added in immortality cheat to the game that prevents player from receiving damage while active.

#### Added
- Health and collision damage to the player, projectiles, enemies and meteors
- Health bars above the player, enemies and meteors showing how much health they still have
- Ship prefab shared across levels
- Enemy *(Alien ship)* and projectile variants with distinctive colors, health, damage and projectiles
- Cheat manager with `Immortality` cheat (activated by `I` key) that prevents player from receiving damage while it is active 
- Credits that can be earned by damaging Alien ships and meteors
- Game states
  - `PLAYING_LEVEL`
    - default state
  - `GAME_OVER`
    - triggered when the player is dead
    - ends the game (destroys the game window)
- Custom models for meteor and alien projectiles

#### Changed
- Colliding object now deal damage to each other instead of destroying themselves
- Restructured Ship, Enemy, Projectile and Meteor prefabs by moving visuals and colliders to child GOs
- Updated Enemy and Projectile prefabs to *base* prefabs (without visuals) that are shared across their variants

- ![week 05](/images/tyrian/week05.jpg)

---

### Week 06 (10/19 - 10/25)
- hours: 22
- milestone: 4

This week was the most demanding so far, but was very also incredibly rewarding in the end. The main goal was to upgrade the rest of the models and add particle effects. It surprised me how much better the game feels with just a visual few effects. I also created an alternative spaceship model that looks maybe a little bit better than the original, but both of them have their charm. Later I may add an option to select between the models in settings. Based on my friends' feedback I moved the thrusters in both spaceship models and also changed the background color to dark blue, which was a nice change in the end. I even had some spare time to create a simple main menu.

#### Added
- Custom models for projectiles, enemy alien ships and meteors
- Alternative more detailed ship model
- Particle visual effects:
  -  thruster fire
  -  meteor trails
  -  explosions
  -  scrolling star field in the background
- Audio mixer with Music and SFX groups
- Imported *TMP Essential Resources*
- Main menu with level select and credits

#### Changed
- Moved and scaled thrusters in ship model
- Decreased lighting intensity
- Replaced Blender materials for the ship with unity materials
- Background color to dark blue
- Replaced `SoundFXManager` with Audio Source components that are connected to the audio mixer
- Randomized sound effects

- ![week 06 - level](/images/tyrian/week06-level.jpg)
- ![week 06 - main menu](/images/tyrian/week06-main-menu.jpg)
- ![week 06 - level select](/images/tyrian/week06-level-select.jpg)
- ![week 06 - credits](/images/tyrian/week06-credits.jpg)

---

### Week 07 (10/26 - 11/01)
- hours: 20
- milestone: 5

The main goal this week was to add options menu, HUD and pause menu, which I managed relatively easily. Probably the hardest part was to implement the game pause and to manage game states properly. Another quite hard thing I did this week is the background music, which is hopefully not too bad. I also added UI sound effects and managed to fix a few bugs. Lastly, I updated the behavior of alien ships (except cyan which I did not have time for) so that each color has different movement and prepared functions for steering behavior.

#### Added
- In-game UI that displays the HUD and event messages
- Top button selections when a view is shown
- Options menu with volume sliders and controls showcase
- UI selection and click sounds
- Game Utils library that computes an *Euler step* (using the *Forward Euler* formula) and *seek steering behavior*

#### Changed
- Renamed *Settings* to *Options*
- Removed `DontDestroyOnLoad` flag from the `UIManager`
- Turned off player controls when the game is paused or over
- Improved menu appearance
- Changed 3D audio rolloff from logarithmic to linear
- Updated ship movement to avoid strafing
- All alien ships now spawn at random position at the top border of playable area
- Orange alien ship does not move forward anymore
- Randomized start direction of Orange and Magenta alien ships

#### Fixed
- All alien ships now spawn fully inside the playable area
- Explosion sounds now play in the SFX mixer group

- ![week 07 - level](/images/tyrian/week07-game-ui.jpg)
- ![week 07 - pause menu](/images/tyrian/week07-game-pause.jpg)
- ![week 07 - game over](/images/tyrian/week07-game-over.jpg)
- ![week 07 - main menu](/images/tyrian/week07-main-menu.jpg)
- ![week 07 - level select](/images/tyrian/week07-level-select.jpg)
- ![week 07 - options](/images/tyrian/week07-options.jpg)
- ![week 07 - credits](/images/tyrian/week07-credits.jpg)

---

### Week 08 (11/02 - 11/08)
- hours: 13
- milestone: 6

This week I finished updating the alien ship behavior by updating the cyan ship, which now slowly moves down and targets the player. The main change this week was adding a final boss to the game stylized as a UFO. The hardest challenge was to figure out which attacks the boss should do, which states it should have and to define their transitions. The end result will probably need a few tweaks such as making the short-range attack less aggressive, but that will be a task for next week. The rest of the changes were relatively small.

#### Added
- Final boss (at the end of level 3) with long-range, short-range and power-shot attacks and steering movement

#### Changed
- Cyan alien ship now moves forward at constant speed and rotates towards the player
- Levels can now be won when enough enemies (and boss) are destroyed
- Award more credits for destroying enemies by crashing into them
- Simplified audio randomization and copying with `GameUtils` methods
- Updated `EventView` graphics
- Increased alien ship movement and reload speed

- ![week 08 - boss](/images/tyrian/week08-boss.jpg)
- ![week 08 - game over](/images/tyrian/week08-game-over.jpg)
- ![week 08 - win](/images/tyrian/week08-win.jpg)

---

### Week 09 (11/09 - 11/15)
- hours: 23
- milestone: 7

This week I focused on finishing and polishing the game. The most notable additions are purchasable upgrades, ship animation played when entering a level and controls for mobile devices. I also tried to balance out the game and made the boss less aggressive and the whole boss fight last longer. Additionally, I added a cheat for gaining a lot of credits easily and buy upgrades all upgrades at any time. Lastly, I scaled all UI buttons so that they are more handy on mobile devices. Overall the hardest thing for me was to make the UI look pretty and to create the final boss. The rest was relatively easy but also very time consuming. All in all I had a lot of fun while working on this game.

#### Added
- Cheat to gain a lot of credits
- Upgrade menu that appears at the start of a level where player can purchase following upgrades:
  - **Piercing projectiles**: Ship's projectiles fly through all enemies and are destroyed only after the leave the playable area
  - **Increased projectile damage**: Projectiles deal 2x damage
  - **Armor**: Ship gains armor worth 50% of max health
  - **Dual gun**: Ship fires from 2 side guns instead of a single gun in the middle
  - **Faster firing**: Ship reload speed increases by 25%
- Game logo to main screen
- Animator credit
- Health bars to meteors (again, but smaller this time to reduce visual clutter)
- Icons of mobile controls to options
- Ship entry animation
- Optional *Main Menu* button to the *Event* view

#### Changes
- One of 2 messages is shown after finishing a level:
  - `Level complete` on a normal level
  - `You won!` after defeating final boss
- *In-Game UI* canvas' screen match mode from `shrink` to `expand` to match the *Main menu* canvas
- Boss starts with an active shield
- Increase event message text size
- Completing a level now awards 500 credits
- Health bars now show remaining shield marked by cyan color and active invincibility marked by transparent yellow color
- Background music now does not restart when loading/restarting a level and returning to main menu
- Level 1 meteors and aliens spaceships in Levels 2 and 3 vary in sizes
- Balanced all levels to make them more difficult without upgrades
- Decreased the movement speed of the short range attack of the boss to make him less aggressive
- Ship model now uses textures baked in Blender
- Replaced old input system with the new input system to enable mobile controls
- Scaled UI buttons for easier controls on mobile

#### Fixed
- Updated all UI elements to scale correctly with different screen sizes and screen ratios
- Blocked game pausing while upgrade menu is active

- ![week 09 - main menu](/images/tyrian/week09-main-menu.jpg)
- ![week 09 - level select](/images/tyrian/week09-level-select.jpg)
- ![week 09 - options (desktop)](/images/tyrian/week09-options-desktop.jpg)
- ![week 09 - options (mobile)](/images/tyrian/week09-options-mobile.jpg)
- ![week 09 - credits](/images/tyrian/week09-credits.jpg)
- ![week 09 - upgrades menu](/images/tyrian/week09-upgrades.jpg)
- ![week 09 - level (desktop)](/images/tyrian/week09-level-desktop.jpg)
- ![week 09 - level (mobile)](/images/tyrian/week09-level-mobile.jpg)
- ![week 09 - pause menu](/images/tyrian/week09-pause.jpg)
- ![week 09 - game over](/images/tyrian/week09-game-over.jpg)
- ![week 09 - level complete](/images/tyrian/week09-level-complete.jpg)
