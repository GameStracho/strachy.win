---
title: "⛳ GolfMania"
publishDate: 2026-09-25
updateDate: 2026-12-22
description: "3D mini-golfová hra"
year: "2025–2026"
isActive: false
order: 2
techStack:
  - name: "C++"
  - name: "OpenGL"
  - name: "GLSL"
  - name: "CMake"
  - name: "Aseprite"
  - name: "Blender"
links:
  - label: "Repozitář"
    url: "https://gitlab.fi.muni.cz/xstrach/golfmania"
    indicator: "GitLab"
    blank: true
screenshots:
  - src: "/images/golfmania/01.png"
    alt: "Během hry"
  - src: "/images/golfmania/02.png"
    alt: "Během hry (2)"
  - src: "/images/golfmania/03.png"
    alt: "Během hry (3)"
  - src: "/images/golfmania/04.png"
    alt: "Ukázka scény"
  - src: "/images/golfmania/05.png"
    alt: "Ukázka scény (2)"
---

### Parametry

- **Žánr:** Nenáročné
- **Hráči:** Pro jednoho hráče
- **Platformy:** Windows a Linux
- **Herní engine:** [Visitlab Common Framework](https://visitlab.fi.muni.cz/)

### Popis

**GolfMania** je nenáročná 3D minigolfová hra inspirována titulem *Golf With Your Friends (2020)*. Tato hra byla vytvořena v rámci předmětu *API pro počítačovou grafiku (Computer Graphics API)* na FI MU v moderním C++ s využitím renderovacího rozhraní OpenGL 4.5. Plná verze oficiálně vyšla **17. ledna 2026** na platformách Windows a Linux.

V této hře se ocitáte na minigolfovém hřišti, kde je vaším cílem střelit míček do jamky za co **nejmenší počet pokusů**. V cestě vám však stojí překážky, které musíte překonat. Počet pokusů je navíc **omezený**. Pro lepší orientaci na mapě, si můžete navíc **odemknout kameru** a prohlédnout si tak hřiště z jiné perspektivy.

Plná verze hry obsahuje pouze jednu krátkou úroveň, která musela být zjednodušena kvůli nedostatku času před vydáním. Jednoznačně nejtěžší na tomto projektu bylo vytvořit správnou **detekci kolizí** míčku s překážkami. Bohužel jsem s tím měl celkem velké problémy, a tak jsem se nakonec rozhodl kolize zjednodušit, abych je dostal do hratelného stavu. Z tohoto důvodu jsem nechal terén hřiště plochý.

Na to, že se jednalo o moji první dokončenou hru, jsem s výsledkem nakonec spokojený. Při tvorbě hry jsem se hlavně naučil, že vytváření vlastního herního enginu je velmi náročné a obdivuji nadšence, kteří se tomuto vývoji věnují.  
 

### Prohlášení

Veškeré modely a textury jsem vytvořil sám. Při tvorbě efektů a pokročilých funkcí OpenGL nad rámec předmětu jsem čerpal zejména z webových stránek [LearnOpenGL](https://learnopengl.com/). Ve hře jsem použil font [Aseprite](https://fontstruct.com/fontstructions/show/2260539/aseprite-9). Umělá inteligence (AI) nebyla nijak použita během tvorby tohoto projektu.
