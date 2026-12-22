---
title: "⭐ Jak jsem vytvořil hru Tyrian"
description: "Týdenní shrnutí pokroku na mé první hře v Unity – Tyrian."
publishDate: 2026-11-15
updateDate: 2026-11-23
project: "Tyrian"
postType: "Vývojový deník"
tags: ["Unity", "Herní vývoj"]
---

Vítejte v mém vývojovém deníku (DevLogu) ke hře [Tyrian](/cs/projects/tyrian), kterou jsem vytvořil v rámci předmětu Vývoj her I (Game Development I) na FI MU. Tento dokument shrnuje můj týdenní postup prací na hře od začátku až do konce. Celkem mi tvorba tohoto projektu zabrala 107 hodin. Hra byla vydána 15. listopadu 2026 pro systémy Linux, Windows a Android.

#### Prohlášení
Veškeré vizuální prvky jsem vytvořil sám s použitím následujících nástrojů:
- [Blender](https://www.blender.org/) – modely
- [jsfxr](https://sfxr.me/) – zvukové efekty
- [beepbox](https://www.beepbox.co/) – hudba
- [Aseprite](https://www.aseprite.org/) – textury

---

### 1. týden (14. 9. – 20. 9.)
- počet hodin: 7
- milník: 1

I když jsem tento týden neměl na práci na hře příliš mnoho času, s výsledky jsem docela spokojený. Přidal jsem základní pohyb vesmírné lodi, střelbu a padající meteority. Zatím jde vše hladce.

#### Přidáno
- Ovladatelná zlatá vesmírná loď s konstantní rychlostí pohybu, která střílí červené projektily
- Déšť meteoritů – hnědé meteority padající z horní části obrazovky
- Omezená herní plocha s nastavitelnou velikostí
- První 3 úrovně:
  - Úroveň 1: větší a pomalejší meteority
  - Úroveň 2: menší a rychlejší meteority
  - Úroveň 3: meteority různých velikostí, jejichž rychlost odpovídá jejich velikosti

- ![1. týden](/images/tyrian/week01.jpg)

---

### 2. týden (21. 9. – 27. 9.)
- počet hodin: 1,5

Milník 2 ještě nebyl zveřejněn, takže jsem si nebyl úplně jistý, na čem tento týden pracovat. Nakonec jsem přidal možnost přepínání úrovní pro snazší ladění (debugging) a ukazatele úrovní, které informují o tom, která úroveň je právě spuštěna.

#### Přidáno
- Scéna „Game Manager“
- Přepínání úrovní pomocí klávesy „N“
- Škálovatelný ukazatel úrovně v levém horním rohu obrazovky

- ![2. týden](/images/tyrian/week02.jpg)

---

### 3. týden (28. 9. – 4. 10.)
- počet hodin: 6
- milník: 2

Tento týden byl o něco lepší. Přidal jsem nový typ nepřítele – mimozemské lodě, které se pohybují ve stylu hry *Space Invaders* (pohybují se zleva doprava a při nárazu na okraj se posunou dopředu) a zároveň dokážou střílet. Barvu střel hráče jsem změnil na zelenou, aby se odlišily od střel nepřátel. Kromě toho jsem přidal jednoduché zvukové efekty, díky nimž hra působí živěji. Zatím jsem nenarazil na žádné problémy.

#### Přidáno
- Nepřátelé ve stylu *Space Invaders*, kteří střílejí projektily v přímém směru
- Kolize pro loď, střely, nepřátele, nepřátelské střely a meteority
- Továrna na nepřátele, která v pravidelných intervalech vytváří nové nepřátele až do stanoveného limitu
- Zvukové efekty pro zásahy a střelbu, spravované pomocí `SoundFXManager`u

#### Změněno
- Barva střel hráče změněna na zelenou
- Zjednodušen systém přepínání úrovní
- Meteory ve 2. úrovni nahrazeny nepřáteli
- Do 3. úrovně přidáni nepřátelé

- ![3. týden](/images/tyrian/week03.jpg)

---

### 4. týden (5. 10. – 11. 10.)
- počet hodin: 2,5

Tento týden jsem pracoval na vlastní grafice, konkrétně na modelu vesmírné lodi. Nejtěžší bylo po devítiměsíční pauze znovu přijít na to, jak ovládat Blender. Myslím si, že model nakonec vypadá docela dobře. Také jsem upravil umístění směrového světla, aby scéna působila zajímavěji. Nakonec jsem zjistil, že zvukové efekty fungují pouze ve 3. úrovni, což jsem opravil.

#### Přidáno
- Vlastní model lodi

#### Změněno
- Upravena pozice směrového světla ve scéně

#### Opraveno
- Do 1. a 2. úrovně přidán `SoundFXManager`

- ![4. týden](/images/tyrian/week04.jpg)

---

### 5. týden (12. 10. – 18. 10.)
- počet hodin: 12
- milník: 3

Tento týden jsem pokračoval ve vylepšování grafiky vytvořením vlastních modelů pro meteority a projektily nepřátel. Překvapilo mě, jak dobře model meteoru vypadá, i když je to jen mírně zdeformovaná koule. Později v průběhu týdne jsem také přidal systém zdraví a poškození při kolizích pro hráče, meteority a mimozemské lodě. Pokud hráč zemře, hra se prozatím vypne. Dále jsem přidal varianty mimozemských lodí, které mají sice stejné chování, ale liší se hodnotami poškození a zdraví. Nakonec jsem do hry implementoval „cheat“ na nesmrtelnost, který po aktivaci chrání hráče před veškerým poškozením.

#### Přidáno
- Zdraví a poškození při kolizích pro hráče, projektily, nepřátele a meteority
- Ukazatele zdraví (health bary) nad hráčem, nepřáteli a meteority, které zobrazují zbývající množství zdraví
- Prefab lodi sdílený napříč úrovněmi
- Varianty nepřátel (mimozemských lodí) a projektilů, které se liší barvou, zdravím, poškozením a typem střel
- Správce cheatů s „nesmrtelností“ (aktivuje se klávesou `I`), která zabraňuje hráči utrpět poškození
- Kredity, které lze získat poškozením mimozemských lodí a meteorů
- Stavy hry:
  - `PLAYING_LEVEL`
    - výchozí stav
  - `GAME_OVER`
    - aktivuje se po smrti hráče
    - ukončí hru (zavře herní okno)
- Vlastní modely pro meteority a projektily mimozemských lodí

#### Změněno
- Objekty při vzájemné kolizi nyní navzájem udělují poškození, místo toho, aby se okamžitě zničily
- Upravena struktura prefabů lodí, nepřátel, projektilů a meteorů – vizuální prvky a kolizní zóny (collidery) byly přesunuty do podřízených herních objektů (child GOs)
- Prefaby nepřátel a projektilů byly převedeny na „základní“ (base) prefaby (bez vizuální složky), které jsou sdíleny mezi jednotlivými variantami

- ![5. týden](/images/tyrian/week05.jpg)

---

### 6. týden (19. 10. – 25. 10.)
- počet hodin: 22
- milník: 4

Tento týden byl sice zatím nejnáročnější, ale zároveň nejvíce uspokojující. Hlavním cílem bylo aktualizovat zbývající modelů a přidat částicové efektů (particle effects). Překvapilo mě, jak moc se hra vylepšila přidáním pár vizuálních efektů. Vytvořil jsem rovněž alternativní model vesmírné lodi, který vypadá možná o něco lépe než ten původní, i když oba mají své kouzlo. Možná později přidám do nastavení možnost výběru mezi těmito modely. Na základě zpětné vazby od přátel jsem u obou modelů lodí upravil umístění trysek a změnil barvu pozadí na tmavě modrou – což se nakonec ukázalo jako skvělá změna. Zbyl mi dokonce čas i na vytvoření jednoduchého hlavního menu.

#### Přidáno
- Vlastní modely pro projektily, nepřátelské mimozemské lodě a meteority
- Alternativní, detailnější model lodi
- Vizuální částicové efekty:
  - plameny z trysek
  - stopy za meteority
  - výbuchy
  - pohybující se hvězdné pole na pozadí
- Audio mixážní pult (Audio Mixer) se skupinami pro hudbu a zvukové efekty (SFX)
- Importovány zdroje *TMP Essential Resources*
- Hlavní menu s výběrem úrovní a titulky

#### Změněno
- Úprava pozice a velikosti trysek na modelu lodi
- Snížena intenzita osvětlení
- Materiály lodi vytvořené v programu Blender nahrazeny materiály přímo v Unity
- Barva pozadí změněna na tmavě modrou
- `SoundFXManager` nahrazen komponentami `Audio Source` propojenými s audio mixážním pultem
- Zavedena náhodnost u zvukových efektů

- ![6. týden - úroveň](/images/tyrian/week06-level.jpg)
- ![6. týden - hlavní menu](/images/tyrian/week06-main-menu.jpg)
- ![6. týden - výběr úrovní](/images/tyrian/week06-level-select.jpg)
- ![6. týden - titulky](/images/tyrian/week06-credits.jpg)

---

### 7. týden (26.10. - 01.11.)
- hodiny: 20
- milník: 5

Hlavním cílem tohoto týdne bylo přidat nabídku nastavení, HUD a pauzu, což se mi podařilo relativně snadno. Asi nejtěžší bylo implementovat pozastavení hry a správně přepínat herní stavy. Další docela náročnou věcí, kterou jsem tento týden dělal, byla hudba na pozadí, která snad není úplně špatná. Také jsem přidal zvukové efekty uživatelského rozhraní a podařilo se mi opravit pár chyb. Nakonec jsem aktualizoval chování mimozemských lodí (kromě tyrkysové, na kterou jsem neměl čas), aby každá barva měla jiný pohyb, a připravil jsem funkce pro ovládání řízení (steering controls).

#### Přidáno
- Herní rozhraní, které zobrazuje HUD a zprávy o událostech
- Výběry horních tlačítek při zobrazení pohledu
- Nabídka možností s posuvníky hlasitosti a ovládacími prvky
- Zvuky výběru a kliknutí v uživatelském rozhraní
- Knihovna herních nástrojů, která počítá *Eulerův krok* (pomocí vzorce *Forward Euler*) a *chování při hledání a řízení*

#### Změněno
- *Nastavení* přejmenováno na *Možnosti*
- Odebrán příznak `DontDestroyOnLoad` z `UIManager`
- Vypnuto ovládání hráče, když je hra pozastavena nebo skončena
- Vylepšen vzhled nabídky
- Změněn 3D pokles zvuku z logaritmického na lineární
- Aktualizován pohyb lodí, aby se nezvyšovala rychlost při diagonálním pohybu
- Všechny mimozemské lodě se nyní objevují na náhodných pozicích na horním okraji hratelné oblasti
- Oranžová mimozemská loď se již nepohybuje vpřed
- Náhodný směr začátku pohybu oranžových a fialových mimozemských lodí

#### Opraveno
- Všechny mimozemské lodě se nyní objevují plně uvnitř hratelné oblasti
- Zvuky explozí se nyní přehrávají ve skupině mixéru SFX

- ![7. týden - úroveň](/images/tyrian/week07-game-ui.jpg)
- ![7. týden - pauza](/images/tyrian/week07-game-pause.jpg)
- ![7. týden - konec hry](/images/tyrian/week07-game-over.jpg)
- ![7. týden - hlavní menu](/images/tyrian/week07-main-menu.jpg)
- ![7. týden - výběr úrovní](/images/tyrian/week07-level-select.jpg)
- ![7. týden - nastavení](/images/tyrian/week07-options.jpg)
- ![7. týden - titulky](/images/tyrian/week07-credits.jpg)

---

### 8. týden (2. 11. – 8. 11.)
- hodiny: 13
- milník: 6

Tento týden jsem dokončil úpravy chování mimozemských lodí – konkrétně té tyrkysové, která se nyní pomalu pohybuje směrem dolů a zaměřuje se na hráče. Hlavní novinkou týdne bylo přidání závěrečného bosse, stylizovaného do podoby UFO. Nejtěžší bylo navrhnout, jaké útoky by měl boss používat, jaké stavy by měl mít a jak mezi nimi přecházet. Výsledná podoba bude pravděpodobně ještě vyžadovat drobné úpravy, jako například zmírnění agresivity útoku na krátkou vzdálenost, ale tomu se budu věnovat až příští týden. Ostatní změny byly spíše menšího rozsahu.

#### Přidáno
- Závěrečný boss (na konci 3. úrovně) disponující útoky na dálku, na blízko, silnou střelou a schopností manévrovat

#### Změněno
- Tyrkysová mimozemská loď se nyní pohybuje vpřed konstantní rychlostí a natáčí se směrem k hráči
- Úrovně lze nyní vyhrát zničením dostatečného počtu nepřátel (včetně bosse)
- Vyšší odměna (kredity) za zničení nepřátel nárazem
- Zjednodušeno náhodné generování zvuků a jejich kopírování pomocí metod ve třídě `GameUtils`
- Aktualizována grafika pohledu událostí
- Zvýšena rychlost pohybu mimozemských lodí a rychlost jejich nabíjení zbraní

- ![8. týden - boss](/images/tyrian/week08-boss.jpg)
- ![8. týden - konec hry](/images/tyrian/week08-game-over.jpg)
- ![8. týden - výhra](/images/tyrian/week08-win.jpg)

---

### 9. týden (9. 11. – 15. 11.)
- hodiny: 23
- milník: 7

Tento týden jsem se zaměřil na dokončení a vyladění hry. Mezi nejvýraznější novinky patří možnost zakoupit vylepšení, animace lodi na začátku úrovně a ovládání pro mobilní zařízení. Také jsem se věnoval vyvážení hry – upravil jsem chování bosse, aby nebyl tak agresivní, a prodloužil jsem celkovou délku souboje s ním. Přidal jsem rovněž „cheat“, díky kterému lze snadno získat velké množství kreditů a kdykoli si pořídit jakákoliv vylepšení. Nakonec jsem upravil velikost všech tlačítek v uživatelském rozhraní, aby se na mobilních zařízeních lépe používala. Za celou dobu bylo pro mě nejtěžší vytvořit vizuálně přitažlivé uživatelské rozhraní a navrhnout závěrečného bosse. Zbytek práce byl sice poměrně snadný, ale zároveň velmi časově náročný. Práci na této hře jsem si ve výsledku velice užil.

#### Přidáno
- Cheat pro získání velkého množství kreditů
- Menu vylepšení, které se objeví na začátku úrovně, kde si hráč může zakoupit následující vylepšení:
  - **Průrazné projektily**: Projektily lodi proletí všemi nepřáteli a jsou zničeny až po opuštění hratelné oblasti
  - **Zvýšené poškození projektily**: Projektily způsobují dvojnásobné poškození
  - **Brnění**: Loď získává brnění v hodnotě 50 % maximálního zdraví
  - **Dvojité dělo**: Loď střílí ze dvou bočních děl místo jednoho děla uprostřed
  - **Rychlejší střelba**: Rychlost nabíjení lodi se zvyšuje o 25 %
- Logo hry na hlavní obrazovce
- Animátor v titulcích
- Ukazatele zdraví pro meteority (opět, ale tentokrát menší, aby se snížil vizuální zmatek)
- Ikony ovládání pro telefony do možností
- Animace příletu lodi
- Volitelné tlačítko *Hlavní nabídka* pro pohled událostí

#### Změny
- Po dokončení úrovně se zobrazí jedna ze 2 zpráv:
  - `Úroveň dokončena` na normální úrovni
  - `Vyhráli jste!` po poražení finálního bosse
- Režim obrazovky plátna *v herním rozhraní* změněn ze „zmenšení“ na „roztažení“, aby odpovídal plátnu *hlavní nabídky*
- Boss začíná s aktivním štítem
- Zvětšení velikosti textu zpráv událostí
- Dokončení úrovně nyní uděluje 500 kreditů
- Ukazatele zdraví nyní zobrazují zbývající štít označený tyrkysovou barvou a aktivní neporazitelnost označenou průhlednou žlutou barvou
- Hudba na pozadí se nyní nerestartuje při načítání/restartování úrovně a návratu do hlavní nabídky
- Meteority v 1. úrovní a vesmírné lodě mimozemšťanů v úrovních 2 a 3 se liší velikostí
- Vyváženy všechny úrovně, aby byly obtížnější bez vylepšení
- Snížena rychlost pohybu bosse při útoku na krátkou vzdálenost, aby byl méně agresivní
- Model lodi nyní používá textury zapečené v Blenderu
- Nahrazen starý systém ovládání novým systémem ovládání pro umožnění hraní na telefonu
- Zmenšena tlačítka uživatelského rozhraní pro snadnější ovládání na mobilních zařízeních

#### Opraveno
- Aktualizovány všechny prvky uživatelského rozhraní pro správné škálování s různými velikostmi a poměry stran obrazovky
- Zablokováno pozastavení hry, když je aktivní nabídka vylepšení

- ![9. týden - hlavní menu](/images/tyrian/week09-main-menu.jpg)
- ![9. týden - výběr úrovní](/images/tyrian/week09-level-select.jpg)
- ![9. týden - nastavení (na počítači)](/images/tyrian/week09-options-desktop.jpg)
- ![9. týden - nastavení (na telefonu)](/images/tyrian/week09-options-mobile.jpg)
- ![9. týden - titulky](/images/tyrian/week09-credits.jpg)
- ![9. týden - vylepšení](/images/tyrian/week09-upgrades.jpg)
- ![9. týden - úroveň (na počítači)](/images/tyrian/week09-level-desktop.jpg)
- ![9. týden - úroveň (na telefonu)](/images/tyrian/week09-level-mobile.jpg)
- ![9. týden - pauza](/images/tyrian/week09-pause.jpg)
- ![9. týden - konec hry](/images/tyrian/week09-game-over.jpg)
- ![9. týden - dokončení úrovně](/images/tyrian/week09-level-complete.jpg)
