---
title: "🎓 StipLog"
publishDate: 2026-09-25
updateDate: 2026-12-20
description: "Systém pro správu stipendií a grantů"
year: "2026"
isActive: false
order: 4
techStack:
  - name: "React"
  - name: "Tailwind CSS"
  - name: "GraphQL"
  - name: "Prisma"
  - name: "PostgreSQL"
  - name: "Docker"
screenshots:
  - src: "/images/stiplog/student-login.png"
    alt: "Přihlášení (student)"
  - src: "/images/stiplog/student-home.png"
    alt: "Domovská stránka (student)"
  - src: "/images/stiplog/student-grant-programs.png"
    alt: "Přehled stipendijních a grantových programů (student)"
  - src: "/images/stiplog/student-my-requests.png"
    alt: "Přehled vytvořených žádostí (student)"
  - src: "/images/stiplog/student-request-detail.png"
    alt: "Podrobnosti žádosti (student)"
  - src: "/images/stiplog/student-new-request.png"
    alt: "Nová žádost (student)"
  - src: "/images/stiplog/student-account.png"
    alt: "Účet (student)"
  - src: "/images/stiplog/mail-delivery.png"
    alt: "Přehled posílaných e-mailů"
  - src: "/images/stiplog/admin-login.png"
    alt: "Přihlášení (admin)"
  - src: "/images/stiplog/admin-dashboard.png"
    alt: "Řídící panel (admin)"
  - src: "/images/stiplog/admin-automatic-grants.png"
    alt: "Automatické stipendia (admin)"
  - src: "/images/stiplog/admin-nominations.png"
    alt: "Nominace (admin)"
  - src: "/images/stiplog/admin-students.png"
    alt: "Studenti (admin)"
  - src: "/images/stiplog/admin-grant-program-create.png"
    alt: "Vytvoření stipendijního programu (admin)"
  
---

**StipLog** je webová platforma pro správu a evidenci stipendií a grantů. Platforma je rozdělena na 3 části: [studentský portál](#studentský-portál), [administrátorské rozhraní](#administrátorské-rozhraní) a společné [backend API](#backend-api).

Celý projekt vznikl ve 4členném týmu v rámci předmětu *Základy webového vývoje a značkovacích jazyků* na FI MU.

### Studentský portál

Tato část platformy **StipLog** slouží studentům primárně ke **sledování stavu** jejich podaných žádostí, zobrazení dostupných stipendijních programů a k podávání **nových žádostí** o stipendium.

Studenti se do této aplikace přihlašují účtem, který vytvořil jeden z administrátorů. Nemohou se tedy sami registrovat. I tak si mohou změnit své údaje v **nastavení profilu**. V případě zapomenutí hesla mohou studenti také využít služby **resetu hesla**, která jim pošle e-mail s odkazem na stránku, kam mohou zadat nové heslo.

### Administrátorské rozhraní

V této webové aplikaci mohou administrátoři spravovat vytvořené žádosti a studenty. V **řídícím panelu** vidí jejich přehled v určitém období (semestru) rozdělený podle stavu žádostí - *nevyřízené*, *odmítnuté* a *přijaté*. Společně s nimi je k dispozici i jednoduchý přehled celkového i zbývajícího rozpočtu v daném období.

V záložce **automatických grantů** se zobrazují žádosti o prospěchová stipendia, která jsou automaticky vytvořená na základě průměru známek a počtu dokončených zkoušek. Studenti musejí absolvovat všechny zkoušky, aby jim byla žádost vytvořena. Splnění podmínek se kontroluje jedenkrát denně. Administrátoři je mohou zde zkontrolovat a přijmout.

Další užitečnou funkcí administrátorského rozhraní platformy **StipLog** jsou **nominace**. Zde mohou administrátoři nominovat studenta na získání grantu za výzkum či projekt. Tato žádost se studentovi zobrazí ve studentském portálu, kde ji může potvrdit či odmítnout.

Kromě správy žádostí o stipendium je zde i přehled všech registrovaných **studentů**. Aby se usnadnila administrátorům jejich práce s vytvářením studentů, je zde i možnost importu studentů z **Excel** dokumentu.

Poslední důležitou funkcí pro administrátory je správa stipendijních programů. Všechny programy jsou aktivní napříč obdobími, ale rozpočet mají vždy svázaný s určitým obdobím.

### Backend API

Základní kostra celé platformy **StipLog** je backend API, které obsahuje veškeré firemní funkce, jenž jsou sdílené mezi **Studentským portálem** a **Administrátorským rozhraním**. Zejména jsou tu funkce na přihlašování, import studentů, správu žádostí o mnoho dalších. Celé API je postaveno na *GraphQL* pracuje s *PostgreSQL* databází přes *Prisma* ORM.

Celé API je možné jednoduše spustit přes *Docker* společně se službami, které se starají o ukládání nahraných souborů (*MinIO*), e-mailovou komunikaci (*Mailhog*) a správu databáze (*Adminer*). 

> *Poznámka*: e-mailová komunikace probíhá pouze lokálně přes platformu Mailhog. Neposílá tedy žádné e-maily na opravdové e-mailové adresy.

### Rozdělení práce v týmu

Jak již bylo zmíněno, celý projekt vznikal ve 4členném týmu. Práci jsme si rovnoměrně rozdělili podle našich zvolených rolí. První člen týmu vytvářel *administrátorské rozhraní*, druhý člen *studentský portál*. Já jsem si se zbylým členem rozdělil *backend API*.  Myslím si, že jsme si v tomto týmu celkem sedli a práce šla plynule a bez jakýchkoliv potíží.
