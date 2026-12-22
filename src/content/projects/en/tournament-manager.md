---
title: "🏆 Tournament Manager"
publishDate: 2026-09-25
updateDate: 2026-12-22
description: "Desktop app for managing ice-hockey tournaments"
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
  - label: "Repository"
    url: "https://gitlab.fi.muni.cz/xstrach/pv178-project"
    indicator: "GitLab"
    blank: true
screenshots:
  - src: "/images/tournament-manager/login.png"
    alt: "Login"
  - src: "/images/tournament-manager/registration.png"
    alt: "Registration"
  - src: "/images/tournament-manager/home.png"
    alt: "Home page"
  - src: "/images/tournament-manager/tournaments.png"
    alt: "Tournaments overview"
  - src: "/images/tournament-manager/matches-export.png"
    alt: "Export of matches"
  - src: "/images/tournament-manager/results-export.png"
    alt: "Export of results"
  - src: "/images/tournament-manager/tournament-edit.png"
    alt: "Tournament edit"
  - src: "/images/tournament-manager/tournament-edit-match.png"
    alt: "Match edit"
  - src: "/images/tournament-manager/teams.png"
    alt: "Teams overview"
  - src: "/images/tournament-manager/team-edit.png"
    alt: "Team edit"
  - src: "/images/tournament-manager/players.png"
    alt: "Players overview"
  - src: "/images/tournament-manager/player-edit.png"
    alt: "Player edit"
  - src: "/images/tournament-manager/users.png"
    alt: "Users overview"
---

**Tournament Manager** is a desktop application for managing ice-hockey tournaments, available on Windows, Linux, and macOS. It allows administrators to manage players, teams, and tournaments, with the ability to automatically **generate match schedules** based on a chosen format—such as group stages, round-robin (*all against all*), or elimination brackets. Administrators can also assign roles to other users or remove users from the system. Standard users can view existing tournaments, teams, and players. Additionally, all users can easily **export** the match schedule and results of a selected tournament to a text file.

This application was developed as part of the courses *Introduction to C#/.NET Development* and *Project Management and Project* at FI MU. The initial version was built using the *WPF* frontend framework and was exclusive to Windows. Later, beyond the scope of these courses, I expanded the application by integrating the *Avalonia* frontend framework, making it compatible with Windows, Linux, and macOS.

> The attached images are from the WPF version of the application.
> 