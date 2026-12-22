---
title: "🏆 Tournament Manager"
publishDate: 2026-09-25
updateDate: 2026-12-22
description: "Desktopová aplikace pro správu hokejových turnajů"
year: "2025"
isActive: false
order: 1
techStack:
  - name: "C#"
  - name: ".NET"
  - name: "WPF"
  - name: "Avalonia"
  - name: "EF Core"
  - name: "SQLite"
links:
  - label: "Repozitář"
    url: "https://gitlab.fi.muni.cz/xstrach/pv178-project"
    indicator: "GitLab"
    blank: true
screenshots:
  - src: "/images/tournament-manager/login.png"
    alt: "Přihlášení"
  - src: "/images/tournament-manager/registration.png"
    alt: "Registrace"
  - src: "/images/tournament-manager/home.png"
    alt: "Domovská stránka"
  - src: "/images/tournament-manager/tournaments.png"
    alt: "Přehled turnajů"
  - src: "/images/tournament-manager/matches-export.png"
    alt: "Export zápasů"
  - src: "/images/tournament-manager/results-export.png"
    alt: "Export výsledků"
  - src: "/images/tournament-manager/tournament-edit.png"
    alt: "Úprava turnaje"
  - src: "/images/tournament-manager/tournament-edit-match.png"
    alt: "Úprava zápasu"
  - src: "/images/tournament-manager/teams.png"
    alt: "Přehled týmů"
  - src: "/images/tournament-manager/team-edit.png"
    alt: "Úprava týmu"
  - src: "/images/tournament-manager/players.png"
    alt: "Přehled hráčů"
  - src: "/images/tournament-manager/player-edit.png"
    alt: "Úprava hráče"
  - src: "/images/tournament-manager/users.png"
    alt: "Přehled uživatelů"
---

**Tournament Manager** je desktopová aplikace pro správu hokejových turnajů dostupná na operačních systémech Windows, Linux a macOS. Administrátorům nabízí spravovat hráče, týmy a turnaje s automaticky **generovanými zápasy** podle vybrané strategie - skupiny, všichni proti všem nebo eliminační zápasy. Administrátoři mohou měnit role ostatním uživatelům nebo je i smazat. Běžným uživatelům aplikace umožňuje prohlížet vytvořené turnaje, týmy a hráče. Všichni uživatelé mohou navíc využívat jednoduchý **export** zápasů a výsledků vybraného turnaje do textového souboru. 

Tato aplikace vznikla v rámci předmětů *Úvod do vývoje v C#/.NET* a *Správa projektu a projekt* na FI MU. V původní verzi byla aplikace vytvořená v frontendovém frameworku *WPF* a dostupná pouze na Windows. Později jsem se nad rámec těchto předmětů rozhodl aplikaci rozšířit i o frontendový framework *Avalonia*, díky kterém je dostupná na Windows, Linux i macOS.

> Přiložené obrázky pochází z WPF verze aplikace.
