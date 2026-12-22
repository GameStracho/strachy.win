---
title: "🤖 StrachyBot"
publishDate: 2026-09-25
updateDate: 2026-11-26
description: "Všestranný Discord bot se zábavnými minihrami a denními výzvami."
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
  - label: "Novinky ve verzi 2.1.1"
    url: "/cs/blog/strachybot-v2-1-1/"
    indicator: "blog"
  - label: "Pozvat bota"
    url: "https://discord.com/oauth2/authorize?client_id=1024635572591001630&permissions=378880&integration_type=0&scope=bot+applications.commands"
    indicator: "discord"
    blank: true
  - label: "Repozitář"
    url: "https://github.com/GameStracho/StrachyBot"
    indicator: "GitHub"
    blank: true
screenshots:
  - src: "/images/strachybot-v1-3-0/wordle-demo.png"
    alt: "Minihra Wordle"
  - src: "/images/strachybot-v1-3-0/tic-tac-toe-demo.png"
    alt: "Minihra Piškvorky"
  - src: "/images/strachybot-v1-3-0/trivia-demo.png"
    alt: "Vědomostní kvíz (Trivia)"
  - src: "/images/strachybot-v2-1-0/songless-demo.png"
    alt: "Minihra Songless"
  - src: "/images/strachybot-v2-1-0/songless-guess-demo.png"
    alt: "Výběr pokusu pro hru Songless"
  - src: "/images/strachybot-v2-0-0/info-demo.png"
    alt: "Informace o botovi"

---

### Popis

**StrachyBot** je Discord bot naprogramovaný v Pythonu, který přináší interaktivní hry a užitečné funkce na komunitní servery.

Na tomto projektu jsem začal pracovat v roce 2023, kdy jsem přidal prvních pár miniher - `Wordle`, `Tic-Tac-Toe` a `QuoteQuess` (hádání hlášek z anime, později nahrazena hrou `Trivia`). V té době jsem bota musel manuálně spouštět při zapínání počítače, což mě po velice krátké době přestalo bavit. Navíc jsem v té době neměl moc nápadů na rozšíření a přišel jsem o motivaci. Před opuštěním projektu jsem se ještě snažil zprovoznit automatické zálohování herních dat na Google disk, což nakonec nefungovalo.

V roce 2026 jsem se k projektu vrátil a v podstatě jsem ho celý přepsal. Vylepšil jsem strukturu projektu, aby se zjednodušilo přidávání nových příkazů. Místo ukládání herních dat do *json* souboru jsem začal používat *databázi*. Rovněž jsem vylepšil vzhled všech předchozích miniher a jejich ovládání. V neposlední řadě jsem začal bota hostovat na mém *Raspberry Pi 5*, aby tam mohl běžet nonstop.

### Minihry
Základním kamenem **StrachyBota** jsou minihry, které lze hrát sólo nebo ve více hráčích. Můžete se tak utkat se svými kamarády a zjistit, kdo je lepším hráčem.

Všechny spuštěné hry můžete hrát jen po omezenou dobu, kterou lze prodlužovat jakýmikoliv interakcemi (zmáčknutím tlačítek, odesláním odpovědí, atd.). Časové omezení dává hrám větší dynamiku a zároveň bylo zavedeno kvůli limitům ze strany Discordu.

#### Wordle
- počet hráčů: 1

Cílem této hry je uhodnout skryté pětipísmenné slovo. Po každém pokusu se každé písmeno zadaného slovo *obarví* podle toho, zda se ve skrytém slově vyskytuje na stejné pozici (zelená barva), na jakékoliv jiné pozici (žlutá barva) nebo nevyskytuje (černá barva). Na uhodnutí skrytého slova máte pouze **6 pokusů**, takže musíte správně volit slova.

Při startu hry si můžete vybrat ze 2 režimů - klasický a denní výzva. V **klasickém režimu** se skryté slovo vybírá zcela náhodně a zadané pokusy jsou odhalené všem ostatním hráčům. Tento režim lze hrát opakovaně bez jakýchkoli limitů. **Denní výzvu** je možné naopak spustit pouze jednou denně, protože ve stejný den hádají všichni hráči stejné slovo. V tomto režimu jsou navíc všechny pokusy před ostatními hráči skryty (lze je „odtajnit“ kliknutím na daný pokus), aby se přecházelo podvádění na komunitních serverech. 

#### Piškvorky (Tic-Tac-Toe)
- počet hráčů: 1-2

V této hře můžete vyzvat jakéhokoliv soupeře na zápas v klasických piškvorkách. Při zakládání zápasu je rovně možné vybrat i velikost hrací plochy - `3x3`, `4x4` a `5x5`. Pro výhru v `3x3` režimu musíte spojit vaše 3 symboly v libovolném směru (vertikálně, horizontálně nebo diagonálně). Když obě strany zaberou všechny pole a žádná strana nespojí 3 symboly, nastává remíza. Ostatní režimy se kromě velikosti hrací plochy liší i v tom, že je nutné spojit 4 symboly pro výhru.

Hráčské **symboly** se v průběhu roku mění. Na valentýna tak můžete hrát se srdíčky, v létě naopak za slunce s vlnou a v zimě zase za sněhuláka s vánočním stromečkem.

Pro spuštění režimu pro **jednoho hráče** stačí vybrat jakéhokoliv bota (např. *StrachyBota*) za svého soupeře. Ten  v každém svém kole automaticky vybírá ten nejlepší možný tah. Pokud je nejlepších tahů více, vybere z nich jeden náhodně.

#### Kvíz (Trivia)
- počet hráčů: 1

V této vědomostní minihře musíte rychle odpovědět na náhodně vybranou otázku výběrem ze 4 možností dříve než vám vyprší čas. Otázky jsou tématicky řazené do **25 kategorií** (např. zeměpis, historie, obecné znalosti, sport a filmy) a **3 úrovní obtížnosti** (lehká, střední, těžká). Před začátkem hry si můžete vybrat konkrétní kategorii a obtížnost, nebo nechat obojí na náhodě.

#### Songless
- počet hráčů: 1

Tato hra funguje na stejném principu jako [Wordle](#wordle) s tím rozdílem, že v této variaci místo skrytého slova hledáte písničku. N začátku hry dostanete krátký **úryvek** písničky, který vám pomůže píseň uhádnout. Zadaný pokus se obarví žlutou barvou, pokud jste správně uhodli **hlavního interpreta** (nikoliv spoluautora). Při každém nesprávném pokusu se úryvek písničky prodlužuje, což hádání posupně zjednodušuje.

**Dostupných písniček** je momentálně více než 1 600 ze 7 různých kategorií (např. `Hip-Hop`, `Video hry` a `České hity`). Tento seznam se každý týden automaticky rozšije skenováním více než 40 různých seznamů skladeb (playlistů) na platformě *Deezer*. **Denní výzva** je pro každou kategorii unikátní, můžete tak každý den hrát denní výzvu pro každou kategorii a rozšířit si tak svoje hudební obzory.

### Užitečné funkce

Kromě již zmíněných miniher **StrachyBot** nabízí také pár užitečných příkazů na sledování jeho aktuálního stavu, informací o hrách a správu komunitních serverů. 

#### Info

Zobrazí důležité informace o botovi. Zejména ukazuje přehled změn od předchozí verze, dále jak dlouho bot běží a jeho aktuální verzi.

### Dostupné příkazy
| Příkaz | Popis
|---|---|
| `/info` | Zobrazí důležité [informace](#info) o botovi. |
| `/songless` | Spouští minihru [Songless](#songless). |
| `/songless-guess` | Do nejnovější aktivní hry [Songless](#songless) odešle vybraný tip. Podporuje automatické doplňování možností. |
| `/tic-tac-toe` | Spouští minihru [Piškvorky (Tic-Tac-Toe)](#piškvorky-tic-tac-toe) s možností výběru soupeře. |
| `/trivia` | Spouští minihru [Kvíz (Trivia)](#kvíz-trivia). | 
| `/wordle` | Spouští minihru [Wordle](#wordle). | 
