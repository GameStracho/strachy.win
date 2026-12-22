---
title: "⛳ GolfMania"
publishDate: 2026-09-25
updateDate: 2026-12-22
description: "3D mini-golf game"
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
  - label: "Repository"
    url: "https://gitlab.fi.muni.cz/xstrach/golfmania"
    indicator: "GitLab"
    blank: true
screenshots:
  - src: "/images/golfmania/01.png"
    alt: "Gameplay"
  - src: "/images/golfmania/02.png"
    alt: "Gameplay (2)"
  - src: "/images/golfmania/03.png"
    alt: "Gameplay (3)"
  - src: "/images/golfmania/04.png"
    alt: "Scene preview"
  - src: "/images/golfmania/05.png"
    alt: "Scene preview (2)"
---

### Parameters

- Genre: Casual
- Players: Single-player
- Platforms: Windows and Linux
- Game engine: [Visitlab Common Framework](https://visitlab.fi.muni.cz/)

### Description

**GolfMania** is a casual 3D minigolf game inspired by the title *Golf With Your Friends (2020)*. The game was developed as part of the *Computer Graphics API* course at FI MU, using modern C++ and the OpenGL 4.5 rendering API. The full version was officially released on **January 17, 2026**, for Windows and Linux.

In the game, you find yourself on a minigolf course where the goal is to get the ball into the hole in **as few strokes as possible**. However, you must overcome various obstacles standing in your way, and the number of strokes allowed is **limited**. To help you navigate the map, you can also **unlock the camera** to view the course from a different perspective.

The full version contains only one short level, which had to be simplified due to time constraints leading up to the release. By far the most challenging aspect of the project was implementing accurate **collision detection** between the ball and the obstacles. Unfortunately, I encountered significant difficulties with this, so I ultimately decided to simplify the collision logic to ensure the game remained playable. For this reason, the course terrain is flat.

Considering this was my first completed game, I am satisfied with the result. Through this process, I learned that building a custom game engine is an extremely demanding task, and I have great respect for the enthusiasts who dedicate themselves to such development.

### Disclaimer

I created all the models and textures myself. For the implementation of effects and advanced OpenGL features that go beyond the scope of the course, I relied primarily on the [LearnOpenGL](https://learnopengl.com/) website. The game uses the [Aseprite](https://fontstruct.com/fontstructions/show/2260539/aseprite-9) font. Artificial intelligence (AI) was not used in any capacity during the creation of this project.
