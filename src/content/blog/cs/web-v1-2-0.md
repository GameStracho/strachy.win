---
title: "🌐 Vylepšení herní nabídky"
description: "Vylepšení vzhledu stránek s hrami a zpřístupnění nových her."
publishDate: 2026-12-31
project: "strachy.win"
postType: "Aktualizace"
tags: ["v1.2.0"]
---

V roce 2026 se hlásím už naposledy, tentokrát s novou aktualizací webu. V této aktualizaci jsem se zaměřil na vylepšení stránek s dostupnými hrami. Původně byla dostupná pouze jediná hra - **Pong** v její neúplné verzi. Navíc odkaz na tuto hru byl v rozcestníku **20 Games Challenge**, který jsem se rozhodl smazat. Jako rozcestník pro hry slouží nově slouží sekce **Hry**. Zde jsou hry rozdělené do 3 kategorií - **Nativní**, **Godot** a **Unity**. Karty her jsou rovněž vylepšené tak, aby připomínaly běžné ikony aplikací, které se navíc dají nově filtrovat.

Kromě vylepšení vzhledu herní nabídky, jsem rovněž upravil vzhled detailních stránek pro každou hru. Nově se zde zobrazuje popis hry, parametry a ovládání (pouze v záložce *Desktop*). Každá hra má až 2 verze - *Desktop* a *Mobil*, mezi kterými si můžete jednoduše přepnout výběrem odpovídající **záložky**. Rozhodl jsem se tyto verze rozdělit zejména kvůli optimalizacím a rozdílům v rozhraní. Přehrávače her nově nenačítají hru rovnou. Místo toho čekají na zmáčknutí tlačítka *Hrát*. Po zmáčknutí tohoto tlačítka se také zobrazí možnost **zvětšit herní přehrávač** na celou obrazovku pod jeho pravým dolním rohem. Hernímu přehrávači jsem rovněž přidal podporu pro Unity hry.

Aby toho nebylo málo, tak jsem ještě zpřístupnil nejnovější verzi hry **Pong** a **Tyrian**. Během práce na této aktualizaci jsem měl asi největší problémy s nefunkčními zvuky hry **Tyrian**. Chyba nakonec spočívala v tom, že jsem neměl nainstalovaný nástroj `ffmpeg`. Bez něj se zvukové soubory nepřipojovaly ke zvukovým komponentám a nic kvůli tomu nebylo slyšet. Tento nedostatek jsem naštěstí opravil a vše by mělo hladce běžet.

### Ukázka
  - ![Nabídka her](/images/web-v1-2-0/games-cs.png)
  - ![Detail hry](/images/web-v1-2-0/game-detail-cs.png)
  - ![Zvětšená hra](/images/web-v1-2-0/maximized-game-cs.png)
