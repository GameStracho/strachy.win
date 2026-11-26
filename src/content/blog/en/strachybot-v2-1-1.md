---
title: "🤖 Songless improved"
description: "Songless gets two new categories (Pop, CZ_SK Rap), an expanded Gaming category, smarter guess suggestions, and several bug fixes."
publishDate: 2026-09-11
project: "StrachyBot"
postType: "Patch Notes"
tags: ["v2.1.1"]
---

Thank you so much for your feedback on the game **Songless** ❤️. I have implemented all your great ideas and released them over time. You may have already noticed some of the tweaks, but here is the full list of changes.

### What's new
- New `Pop` category: all songs from the old `All` category have been moved here
- New `CZ_SK Rap` category
- The `Gaming` category has been expanded to include soundtracks from the following games:
  - Minecraft
  - Undertale
  - Terraria (including the Calamity mod)
  - Dark Souls
  - Persona

### What has changed
- The `songless-guess` command now suggests songs only from the category of the current match
- Removed the confirmation step for the `Skip` button
- The `All` category now contains all songs from every other category
- Long song titles and artist names in the `songless-guess` menu are now truncated so that the artist's name takes up no more than half of the allowed limit (50 characters)

### What has been fixed
- Search via the `songless-guess` command now ignores diacritics
- Increased the time allowed to interact with the confirmation window
