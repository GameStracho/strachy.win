---
title: "🔬 SV-COMP"
publishDate: 2026-09-25
updateDate: 2026-12-20
description: "Webová aplikace a CLI nástroje pro vyhodnocování výsledků soutěže SV-COMP"
year: "2025–2026"
isActive: false
order: 3
techStack:
  - name: "C#"
  - name: ".NET"
  - name: "EF Core"
  - name: "MariaDB"
  - name: "Blazor"
  - name: "Docker"
links:
  - label: "Živá ukázka"
    url: "https://svcomp.strachy.win"
    indicator: "sv-comp"
    blank: true
  - label: "Repozitář"
    url: "https://gitlab.fi.muni.cz/xstrach/sv-comp"
    indicator: "GitLab"
    blank: true
  - label: "Bakalářská práce"
    url: "https://is.muni.cz/th/spu7q/"
    indicator: "IS MUNI"
    blank: true
screenshots:
  - src: "/images/sv-comp/home.png"
    alt: "Domovská stránka"
  - src: "/images/sv-comp/reproduction.png"
    alt: "Reprodukce výsledků"
  - src: "/images/sv-comp/description.png"
    alt: "Popis ročníku"
  - src: "/images/sv-comp/verification-quantile-plots.png"
    alt: "Kvantilové grafy verifikace"
  - src: "/images/sv-comp/verification-results.png"
    alt: "Výsledky verifikace"
  - src: "/images/sv-comp/verification-results-filtered.png"
    alt: "Výsledky verifikace (filtrovány)"
  - src: "/images/sv-comp/validation-results-filtered.png"
    alt: "Výsledky validace (filtrovány)"
  - src: "/images/sv-comp/statistics.png"
    alt: "Statistiky spuštění nástrojů"
  - src: "/images/sv-comp/detailed-results.png"
    alt: "Detailní výsledky spuštění nástrojů"
  - src: "/images/sv-comp/detailed-results-filtered.png"
    alt: "Detailní výsledky spuštění nástrojů (filtrovány)"
---

Projekt **SV-COMP Evaluation Scripts** představuje ucelenou sadu nástrojů pro zpracování, vyhodnocení a vizualizaci výsledků z mezinárodní soutěže v automatickém ověřování softwaru (**SV-COMP**). Výsledky soutěže pomáhají výzkumníkům zlepšovat nástroje, které do soutěže přihlásili.

Tento projekt vznikl v rámci mé bakalářské práce na FI MUNI a skládá se ze 2 hlavních částí: [konzolové aplikace](#konzolová-aplikace) a [webové aplikace](#webová-aplikace), které sdílí společnou knihovnu pro správu databáze. 

Cílem této práce bylo nezávisle vytvořit skripty pro vyhodnocení výsledků soutěže SV-COMP od ročníku 2025 společně a zobrazit je na dynamicky generovaných webových stránkách. Celé zadání, detailní popis projektu a jeho výsledky si můžete přečíst v mé [bakalářské práci](https://is.muni.cz/th/spu7q/).

### Konzolová aplikace

Tato část projektu, také zvaná **DbManager**, představuje sadu *C#/.NET* nástrojů (skriptů) pro správu výsledků a jejich vyhodnocení. Příkazy se spouští na základě vstupních parametrů, které jsou automaticky zparsovány a předány odpovídajícímu příkazu. Vstupní příkazy `structure`, `results` a `tools` pracují s volně dostupnými daty na [oficiálních stránkách soutěže SV-COMP](https://sv-comp.sosy-lab.org/).

#### Přehled dostupných příkazů

| Příkaz | Popis |
| ------------------------- | ------------------------------------------------------------------------- |
| `delete` | Smaže databázi soutěže |
| `structure` | Vytvoří nebo aktualizuje databázi ze souboru `category-structure.yml` |
| `results` | Načte archivy výsledků BenchExec do databáze |
| `evaluate` | Přepočítá skóre základních / meta kategorií |
| `qplot` | Zkopíruje soubory SVG s kvantilovými grafy do webové aplikace |
| `tools` | Načte soubory YAML nástroje FmTools do databáze `FmTools` |
| `load` | Postupně spustí `delete`, `structure`, `results`, `evaluate` a `qplot` |

### Webová aplikace

Pro generování dynamických webových stránek jsem vytvořil *ASP.NET MVC* webovou aplikaci, která načítá data databáze, kterou spravuje konzolová aplikace. Webová aplikace sama o sobě žádné výsledky nijak nevyhodnocuje, pouze je zobrazuje.

Hlavními funkcemi, které tato aplikace nabízí, je přehled verifikačních a validačních výsledků. Nesmí rovněž chybět přehled detailních výsledků spuštění nástrojů nad kontrolními benchmarky. Všechny tyto tabulky lze také filtrovat a detailní výsledky plně podporují stránkování.

> Poznámka: Celkový vzhled webové aplikace byl inspirován [oficiálními stránkami soutěže SV-COMP](https://sv-comp.sosy-lab.org/) a následně modernizován. 
