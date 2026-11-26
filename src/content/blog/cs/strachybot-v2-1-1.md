---
title: "🤖 Vylepšení Songlessu"
description: "Songless získává dvě nové kategorie (Pop, CZ_SK Rap), rozšířenou kategorii Gaming, chytřejší našeptávání tipů a několik oprav chyb."
publishDate: 2026-09-11
project: "StrachyBot"
postType: "Patch Notes"
tags: ["v2.1.1"]
---

Mockrát vám děkuji za vaší zpětnou vazbu ke hře **Songless** ❤️. Všechny vaše skvělé nápady jsem implementoval a průběžně vydával. Některých úprav jste si už nejspíše všimli, nicméně tady máte seznam všech změn.

### Co přibylo
- Nová kategorie `Pop`, do které byly přesunuty všechny písničky ze staré kategorie `All`
- Nová kategorie `CZ_SK Rap`
- Kategorie `Gaming` byla rozšířena o soundtracky z následujících her:
  - Minecraft
  - Undertale
  - Terraria (včetně Calamity módu)
  - Dark Souls
  - Persona

### Co se změnilo 
- Příkaz `songless-guess` našeptává písničky pouze z kategorie nejnovějšího právě probíhajícího zápasu
- Odstraněno potvrzování zmáčknutého tlačítka `Skip` (Přeskočit)
- Kategorie `All` obsahuje všechny písničky ze všech ostatních kategorií
- Dlouhé názvy písniček a jména interpretů se v nabídce příkazu `songless-guess` zkracují tak, aby jméno interpreta zabíralo maximálně polovinu povoleného limitu (50 znaků)

### Co se opravilo
- Vyhledávání pomocí příkazu `songless-guess` ignoruje diakritiku
- Prodloužen čas na interakci s potvrzovacím oknem
