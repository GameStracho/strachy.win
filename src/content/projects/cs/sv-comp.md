---
title: "🔬 SV-COMP Evaluation Scripts"
publishDate: 2026-09-25
description: "Webová aplikace a CLI nástroje pro vyhodnocování výsledků soutěže SV-COMP."
longDescription: "Webová aplikace a sada nástrojů pro příkazovou řádku určená k načítání, vyhodnocování a vizualizaci výsledků mezinárodní soutěže v ověřování softwaru (SV-COMP). Umožňuje automatické zpracování benchmarků a jejich interaktivní porovnávání."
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
  - label: "Stránky"
    url: "https://svcomp.strachy.win"
    indicator: "sv-comp"
    blank: true
  - label: "Repozitář"
    url: "https://gitlab.fi.muni.cz/xstrach/sv-comp"
    indicator: "GitLab"
    blank: true
---

Projekt **SV-COMP Evaluation Scripts** představuje ucelenou sadu nástrojů pro zpracování, vyhodnocení a vizualizaci výsledků z mezinárodní soutěže v automatickém ověřování softwaru (**SV-COMP**).

### Funkce a možnosti
- **Načítání dat**: Parsování rozsáhlých XML/CSV výstupů generovaných soutěžními verifikačními nástroji.
- **Bodování a kvantilové analýzy**: Výpočet soutěžních bodů, penalizací a distribuce časů běhu na CPU.
- **Interaktivní vizualizace**: Webová aplikace umožňující výzkumníkům porovnávat výkony jednotlivých nástrojů napříč kategoriemi.
