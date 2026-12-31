---
title: "🌐 Enhancing the game selection"
description: "Improving the appearance of game pages and making new games available."
publishDate: 2026-12-31
project: "strachy.win"
postType: "Patch Notes"
tags: ["v1.2.0"]
---

I’m checking in one last time for 2026, this time with a new website update. In this update, I’ve focused on improving the pages where the available games are listed. Previously, only one game was available - an incomplete version of **Pong**. What's more, the link to it was located within a "20 Games Challenge" hub, which I have now removed. The **Games** section now serves as the central hub for all games. Here, they are organized into three categories: **Native**, **Godot**, and **Unity**. The game cards have also been redesigned to resemble standard application icons, and they can now be filtered.

In addition to enhancing the appearance of the game selection, I’ve also updated the layout of the individual game detail pages. These now display a description of the game, its parameters, and the controls (available under the *Desktop* tab). Each game may have up to two versions - *Desktop* and *Mobile*. You can easily switch between them using the corresponding **tabs**. I decided to separate these versions primarily due to differences in optimization and user interface. The game players no longer load the game automatically. Instead, they wait for you to click the *Play* button. Once clicked, an option to **expand the game player** to full screen appears near its bottom-right corner. I have also added support for Unity games to the game player.

To top it all off, I’ve made the latest versions of **Pong** and **Tyrian** available to play. While working on this update, the biggest issue I encountered involved the audio in the game **Tyrian** not working. It turned out that the `ffmpeg` tool wasn't installed. Without it, the audio files failed to attach to the sound components, resulting in no sound. Fortunately, I’ve fixed this, and everything should now run smoothly.

### Showcase
  - ![Game selection](/images/web-v1-2-0/games-en.png)
  - ![Game details](/images/web-v1-2-0/game-detail-en.png)
  - ![Maximized game](/images/web-v1-2-0/maximized-game-en.png)
