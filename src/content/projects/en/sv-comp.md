---
title: "🔬 SV-COMP"
publishDate: 2026-09-25
updateDate: 2026-12-20
description: "Web application and CLI tools for evaluating SV-COMP competition results"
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
  - label: "Live demo"
    url: "https://svcomp.strachy.win"
    indicator: "sv-comp"
    blank: true
  - label: "Repository"
    url: "https://gitlab.fi.muni.cz/xstrach/sv-comp"
    indicator: "GitLab"
    blank: true
  - label: "Bachelor's thesis"
    url: "https://is.muni.cz/th/spu7q/?lang=en;setlang=en"
    indicator: "MUNI IS"
    blank: true
screenshots:
  - src: "/images/sv-comp/home.png"
    alt: "Home page"
  - src: "/images/sv-comp/reproduction.png"
    alt: "Reproduction of results"
  - src: "/images/sv-comp/description.png"
    alt: "Edition description"
  - src: "/images/sv-comp/verification-quantile-plots.png"
    alt: "Verification quantile plots"
  - src: "/images/sv-comp/verification-results.png"
    alt: "Verification results"
  - src: "/images/sv-comp/verification-results-filtered.png"
    alt: "Verification results (filtered)"
  - src: "/images/sv-comp/validation-results-filtered.png"
    alt: "Validation results (filtered)"
  - src: "/images/sv-comp/statistics.png"
    alt: "Statistics of tool runs"
  - src: "/images/sv-comp/detailed-results.png"
    alt: "Detailed results of tool runs"
  - src: "/images/sv-comp/detailed-results-filtered.png"
    alt: "Detailed results of tool runs (filtered)"
---

The **SV-COMP Evaluation Scripts** project provides a comprehensive suite of tools for processing, evaluating, and visualizing results from the international competition on software verification (**SV-COMP**). The competition results help researchers improve the tools they have submitted to the event.

This project was developed as part of my bachelor's thesis at the FI MU, the project consists of two main components: a [CLI application](#command-line-application) and a [web application](#web-application). Both application share a common library for database management.

The aim of this thesis was to independently develop scripts to evaluate the results of the SV-COMP competition (from the 2025 edition onwards) and to display these results on dynamically generated web pages. You can read the full project assignment, a detailed description of the project, and its outcomes in my [bachelor's thesis](https://is.muni.cz/th/spu7q/?lang=en;setlang=en).

### CLI Application

This part of the project, also referred to as **DbManager**, consists of a set of *C#/.NET* tools (scripts) for managing and evaluating results. Commands are executed based on input parameters, which are automatically parsed and passed to the corresponding command. The commands `structure`, `results`, and `tools` operate on data that is publicly available on the [official SV-COMP competition website](https://sv-comp.sosy-lab.org/).

#### Overview of Available Commands

| Command | Description |
| ------------------------- | ------------------------------------------------------------------------- |
| `delete` | Delete a competition database |
| `structure` | Create or update a database from `category-structure.yml` |
| `results` | Load BenchExec result archives into the database |
| `evaluate` | Recalculate Base / Meta category scores |
| `qplot` | Copy quantile plot SVG files to the `WebApp` |
| `tools` | Load `FmTools` YAML files into the `FmTools` database |
| `load` | Run `delete` + `structure` + `results` + `evaluate` + `qplot` in sequence |

### Web Application

To generate dynamic web pages, I created an *ASP.NET MVC* web application that retrieves data from a database managed by the CLI application. The web application itself does not process or evaluate the results, it only displays them.

The primary functionality offered by this application is an overview of verification and validation results. It also includes a detailed breakdown of the results obtained by running tools against specific benchmarks. All these tables support filtering, and the detailed results feature full pagination.

> Note: The overall design of the web application was inspired by the [official SV-COMP competition website](https://sv-comp.sosy-lab.org/) and subsequently modernized.
