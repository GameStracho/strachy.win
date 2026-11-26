---
title: "🤖 StrachyBot"
publishDate: 2026-09-25
updateDate: 2026-11-26
description: "Všestranný Discord bot se zábavnými mini-hrami a denními výzvami."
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
  - label: "Novinky ve verzi 1.3"
    url: "/cs/blog/strachybot-v1-3-0/"
    indicator: "blog"
  - label: "Pozvat bota"
    url: "https://discord.com/oauth2/authorize?client_id=1024635572591001630&permissions=378880&integration_type=0&scope=bot+applications.commands"
    indicator: "discord"
screenshots:
  - src: "/images/strachybot-v1-3-0/wordle-demo.png"
    alt: "Minihra Wordle na Discordu"
  - src: "/images/strachybot-v1-3-0/tic-tac-toe-demo.png"
    alt: "Minihra Piškvorky na Discordu"
  - src: "/images/strachybot-v1-3-0/trivia-demo.png"
    alt: "Vědomostní kvíz na Discordu"
  - src: "/images/strachybot-v1-3-0/info-demo.png"
    alt: "Příkaz info na Discordu"
---

### Popis

**StrachyBot** je Discord bot naprogramovaný v Pythonu, který přináší interaktivní hry a užitečné funkce na komunitní servery.

### Dostupné příkazy
| Command | Description
|---|---|
| `/info` | Zobrazí důležité informace o botovi -  např. jak dlouho bot běží, jaká je aktuální verze a přehled změn od předchozí verze. |
| `/songless` | Spouští mini-hru `Songless` |
| `/songless-guess` | Do nejnovější aktivní hry `Songless` odešle vybraný tip. Podporuje automatické doplňování možností. |
| `/tic-tac-toe` | Spouští mini-hru `Tic-Tac-Toe` s možností výběru soupeře. |
| `/trivia` | Spouští mini-hru `Trivia`. | 
| `/wordle` | Spouští mini-hru `Wordle`. | 

### Minihry a zajímavosti
- **Wordle 2.0**: Hrajte samostatně nebo se zapojte do sdílené **Denní výzvy**, kde jsou jednotlivé tipy skryté před ostatními.
- **Piškvorky**: Hrajte proti ostatním hráčům na serveru nebo vyzkoušejte hru proti botovi s optimální strategií.
- **Kvízy**: Soutěžte v otázkách z 25 různých kategorií a 3 úrovní obtížnosti.
