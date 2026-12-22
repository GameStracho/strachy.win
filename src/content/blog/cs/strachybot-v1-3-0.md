---
title: "🤖 StrachyBot se vrací"
description: "Po 3,5 letech se StrachyBot vrací s kompletním přepsáním kódu, vylepšenými hrami hrami (Wordle a Piškvorky) a novou hrou Kvíz."
publishDate: 2026-08-10
project: "StrachyBot"
postType: "Aktualizace"
tags: ["v1.3.0"]
---

Po neuvěřitelných třech a půl letech se StrachyBot opět vrací, tentokrát mnohem lepší, spolehlivější a hlavně zábavnější.
Kdybyste měli nápady, co bych mohl přidat nebo upravit, neváhejte mi napsat. 😉

### Co se změnilo:
- Přepsal jsem tak 90% kódu a upravil strukturu kvůli větší stabilitě a jednoduššímu vývoji nových mini-her
- Všechny spuštěné hry se nově ukládají do databáze místo JSON souboru, aby se zamezilo problémům při souběžném upravování souboru
- Databáze se každý den automaticky zálohuje
- Nový příkaz `/info`, který zobrazuje základní informace o botovi a jeho změny od poslední verze
- Nová sjednocený vzhled všech používaných ikon a nové logo
- Sezónní emotikony pro mini-hry pro více hráčů (momentálně platí pouze pro Piškvorky)
- Všechny mini-hry jsou nově časově omezeny, aby  - čas se automaticky prodlužuje při každé interakci (např. stisku tlačítka)

### Wordle 2.0
- Příkazy `/wordle_play` a `/wordle_guess` sjednoceny do příkazu `/wordle`
- Nové čistší UI, které zobrazuje použité slova a obsahuje nové tlačítka **Zadat slovo**, **Náhodné slovo** a **Vzdát se**
- **Denní výzva** - každý den se vybere náhodné slovo, které je stejné pro všechny, zadaná slova a použitá písmena jsou skrytá, aby mohlo hrát více hráčů ve stejný moment bez spoilerů

### Piškvorky (Tic-Tac-Toe) 2.0
- Hra proti Botovi (Auto-play) - při hře proti jakémukoliv botovi (např. @StrachyBot) se automaticky za bota vybere automaticky nejlepší možný tah
- Přehlednější zobrazení stavu hry a určení, kdo je zrovna na řadě

### Kvíz (Trivia)
- Nová vědomostní hra s výběrem otázek z 25 různých kategorií *(např. zeměpis, historie, obecné znalosti, sport, filmy, atd.)* a 3 úrovní obtížnosti *(lehká, střední, těžká)*
- Tato hra nahradila starou mini-hru `Quote Guess`, kde šlo o hádání hlášek z anime

### Ukázky

- ![Aktualizovaná hra Wordle](/images/strachybot-v1-3-0/wordle-demo.png)
- ![Aktualizovaná hra Piškvorky](/images/strachybot-v1-3-0/tic-tac-toe-demo.png)
- ![Nová hra Kvíz](/images/strachybot-v1-3-0/trivia-demo.png)
- ![Nový příkaz Info](/images/strachybot-v1-3-0/info-demo.png)
