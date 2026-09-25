---
title: "🎓 StipLog"
description: "Systém pro správu grantů a stipendií vytvořený 4členným týmem."
longDescription: "Komplexní systém pro správu univerzitních grantů a stipendií vyvinutý v rámci 4členného týmového projektu pro předmět PB138. Nabízí automatizované procesy podávání žádostí pro studenty, vyhodnocovací rozhraní pro administrátory a integrovanou poštovní službu."
year: "2026"
isActive: false
order: 4
techStack:
  - name: "React"
    icon: "React"
  - name: "Tailwind CSS"
    icon: "TailwindCSS"
  - name: "GraphQL"
    icon: "GraphQL"
  - name: "Prisma"
    icon: "Prisma"
  - name: "PostgresQL"
    icon: "PostgresQL"
  - name: "Docker"
    icon: "Docker"
links:
  - label: "Studentský Portál"
    url: "https://pb138-app.strachy.win"
    indicator: "student ↗"
    blank: true
  - label: "Admin konzole"
    url: "https://pb138-admin.strachy.win"
    indicator: "admin ↗"
    blank: true
  - label: "Pošta"
    url: "https://pb138-mail.strachy.win"
    indicator: "mail ↗"
    blank: true
---

**StipLog** je webová platforma pro správu a evidenci stipendií a grantů na akademické půdě.

### Architektura a funkce
- **Studentský portál**: Rozhraní pro podávání žádostí o stipendia, sledování stavu schválení a kontrolu historie.
- **Administrační rozhraní**: Přehledná konzole pro hodnotitele s řízením oprávnění na základě rolí a hromadným zpracováním.
- **Poštovní systém**: Integrované notifikace informující žadatele o změnách stavu a chybějících podkladech.
- Kontejnerizované nasazení pomocí Dockeru zajišťující konzistentní běh napříč prostředími.
