---
title: "🤖 StrachyBot"
publishDate: 2026-09-25
updateDate: 2026-11-26
description: "A versatile Discord bot with fun minigames and daily challenges."
year: "2023, 2026"
isActive: true
order: 6
techStack:
  - name: "Python"
  - name: "Discord"
  - name: "SQLAlchemy"
  - name: "PostgreSQL"
  - name: "Docker"
links:
  - label: "New in Version 2.1.1"
    url: "/en/blog/strachybot-v2-1-1/"
    indicator: "blog"
  - label: "Invite bot"
    url: "https://discord.com/oauth2/authorize?client_id=1024635572591001630&permissions=378880&integration_type=0&scope=bot+applications.commands"
    indicator: "discord"
    blank: true
  - label: "Repository"
    url: "https://github.com/GameStracho/StrachyBot"
    indicator: "GitHub"
    blank: true
screenshots:
  - src: "/images/strachybot-v1-3-0/wordle-demo.png"
    alt: "Wordle minigame"
  - src: "/images/strachybot-v1-3-0/tic-tac-toe-demo.png"
    alt: "Tic-Tac-Toe minigame"
  - src: "/images/strachybot-v1-3-0/trivia-demo.png"
    alt: "Knowledge quiz (Trivia)"
  - src: "/images/strachybot-v2-1-0/songless-demo.png"
    alt: "Songless minigame"
  - src: "/images/strachybot-v2-1-0/songless-guess-demo.png"
    alt: "Songless guess selection"
  - src: "/images/strachybot-v2-0-0/info-demo.png"
    alt: "Bot information"
---

### Description

**StrachyBot** is a Discord bot programmed in Python that brings interactive games and useful features to community servers.

I began working on this project in 2023, adding the first few minigames: `Wordle`, `Tic-Tac-Toe`, and `QuoteGuess` (guessing quotes from anime — later replaced by a `Trivia` game). At the time, I had to manually start the bot every time I turned on my computer, which quickly became tedious. Furthermore, I lacked ideas for expansion and lost my motivation. Before abandoning the project, I attempted to set up automatic backups of game data to Google Drive, but that ultimately didn't work.

In 2026, I returned to the project and essentially rewrote it from scratch. I improved the project structure to make adding new commands easier. Instead of storing game data in a *JSON* file, I switched to using a *database*. I also enhanced the appearance and controls of all the existing minigames. Finally, I began hosting the bot on my *Raspberry Pi 5* so that it could run 24/7.

### Minigames
The stepping stone of **StrachoBot** is its collection of minigames, which can be played either solo or in multiplayer. You can compete against your friends to see who is the better player.

All active games have a time limit, which can be extended through various interactions (such as pressing buttons, submitting answers, etc.). This time limit adds a dynamic pace to the games and was also implemented to comply with Discord’s technical limitations.

#### Wordle
- Number of players: 1

The goal of this game is to guess a hidden five-letter word. After each attempt, every letter in your guessed word is *colored* based on whether it appears in the hidden word: green if it is in the correct position, yellow if it appears elsewhere in the word, and black if it does not appear at all. You have only **6 attempts** to guess the hidden word, so choose your words carefully.

At the start of the game, you can choose between two modes: Classic and Daily Challenge. In **Classic mode**, the hidden word is selected completely at random, and your guesses are visible to all other players. This mode can be played repeatedly without any limits. In contrast, the **Daily Challenge** can only be played once a day, as all players are tasked with guessing the same word on any given day. Additionally, in this mode, all guesses are hidden from other players (though they can be "revealed" by clicking on a specific attempt) to prevent cheating on community servers.

#### Tic-Tac-Toe
- Number of players: 1–2

In this game, you can challenge any opponent to a match of classic Tic-Tac-Toe. When setting up a match, you can also choose the size of the playing grid: `3x3`, `4x4`, or `5x5`. To win in the `3x3` mode, you must align 3 of your symbols in any direction (vertically, horizontally, or diagonally). If all spaces are filled without either player aligning 3 symbols, the game ends in a draw. In the other modes, aside from the grid size, the objective changes: you must align 4 symbols to win.

The player **symbols** change throughout the year. For example, on Valentine's Day, you might play with hearts; in the summer, with suns and waves; and in the winter, with snowmen and Christmas trees.

To play in **single-player** mode, simply select a bot (such as *StrachyBot*) as your opponent. On each of its turns, the bot automatically selects the best possible move. If there are multiple "best" moves, it will choose one of them at random.

#### Quiz (Trivia)
- Number of players: 1

In this trivia minigame, you must quickly answer a randomly selected question by choosing from 4 options before time runs out. The questions are organized into **25 categories** (e.g., geography, history, general knowledge, sports, and movies) and **3 difficulty levels** (easy, medium, hard). Before starting the game, you can select a specific category and difficulty level, or leave both to chance.

#### Songless
- Number of players: 1

This game operates on the same principle as [Wordle](#wordle), with the difference that instead of a hidden word, you are trying to identify a song. At the start of the game, you are given a short **snippet** of a song to help you guess it. Your guess will be highlighted in yellow if you have correctly identified the **main artist** (excluding featured artists or co-authors). With each incorrect attempt, the song snippet gets longer, making it progressively easier to guess the song.

There are currently over 1,600 songs available across 7 different categories (e.g., `Hip-Hop`, `Video Games`, and `Czech Hits`). This list is automatically updated every week by scanning more than 40 different playlists on the *Deezer* platform. The **Daily Challenge** is unique to each category, allowing you to play a daily challenge for every category, which is a great way to broaden your musical horizons.

### Useful Features

In addition to the aforementioned mini-games, **StrachyBot** also offers a few useful commands for monitoring its current status, accessing information about games, and managing community servers.

#### Info

Displays important information about the bot. Specifically, it shows an overview of changes since the previous version, as well as how long the bot has been running and its current version.

### Available Commands
| Command | Description
|---|---|
| `/info` | Displays important [information](#info) about the bot. |
| `/songless` | Starts the [Songless](#songless) minigame. |
| `/songless-guess` | Submits a guess to the latest active [Songless](#songless) game. Supports autocomplete for options. |
| `/tic-tac-toe` | Starts a game of [Tic-Tac-Toe](#tic-tac-toe) with the option to choose an opponent. |
| `/trivia` | Starts a [Trivia](#quiz-trivia) minigame. |
| `/wordle` | Starts a [Wordle](#wordle) minigame. |
