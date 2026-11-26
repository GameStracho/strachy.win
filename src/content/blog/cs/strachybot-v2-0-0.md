---
title: "🤖 StrachyBot 2.0 je tady!"
description: "StrachyBot 2.0 přináší logování příkazů, vylepšené Piškvorky a zdrojový kód je nyní veřejně dostupný na GitHubu."
publishDate: 2026-08-18
project: "StrachyBot"
postType: "Release"
tags: ["v2.0.0"]
---

Konečně se mi podařilo dotáhnout kód do stavu, se kterým jsem spokojený a můžu se plně věnovat tvorbě nových miniher. V této verzi se navenek moc věcí nezměnilo a spíš sloužila jako příprava na pozdější rozšiřování.

### Co je nového:
- Každý použitý příkaz se zaznamenává do databáze. Tyto záznamy se budou v budoucnu používat k zobrazení nejpoužívanějších příkazů ve statistikách.
- Výpisy do konzole se také zaznamenávají do databáze, abych mohl jednodušeji ladit chyby v kódu.

### Co se změnilo:
- `Piškvorky` v módu 4x4 a 5x5 nyní vyžadují k výhře spojení 4 políček místo 3
- Příkaz `/info` byl přebarven z modré barvy na tyrkysovou
- Vylepšen vzhled varovných zpráv (např. při hraní hry jiného hráče nebo hraní 2 kol piškvorek po sobě)

### Co je opraveno:
- `Piškvorky`: Zakázáno hraní sám proti sobě
- `Piškovorky`: Bot vybírá náhodně některý z nejlepších možných tahů (oproti výběru prvního nalezeného nejlepšího tahu v předchozí verzi)
- `Wordle`: Skrývání slov v denní výzvě
- `Trivia`: Časový limit zvýšen na 1 minutu
- `Trivia`: Snížen počet počet API dotazů pomocí cachování otázek
- `Trivia`: Zkracování dlouhých odpovědí na maximální povolenou délku štítku tlačítka

Zároveň jsem celý zdrojový kód zveřejnil na [GitHubu](https://github.com/GameStracho/StrachyBot).

### Ukázky
- ![Aktualizovaný příkaz Info](/images/strachybot-v2-0-0/info-demo.png)
- ![Vylepšená varovná zpráva](/images/strachybot-v2-0-0/updated-warning.png)