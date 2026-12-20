---
title: "🎓 StipLog"
publishDate: 2026-09-25
updateDate: 2026-12-20
description: "Scholarship and grant program management system"
year: "2026"
isActive: false
order: 4
techStack:
  - name: "React"
  - name: "Tailwind CSS"
  - name: "GraphQL"
  - name: "Prisma"
  - name: "PostgresQL"
  - name: "Docker"
screenshots:
  - src: "/images/stiplog/student-login.png"
    alt: "Login (student)"
  - src: "/images/stiplog/student-home.png"
    alt: "Home page (student)"
  - src: "/images/stiplog/student-grant-programs.png"
    alt: "Overview of scholarship and grant programs (student)"
  - src: "/images/stiplog/student-my-requests.png"
    alt: "Overview of created requests (student)"
  - src: "/images/stiplog/student-request-detail.png"
    alt: "Request details (student)"
  - src: "/images/stiplog/student-new-request.png"
    alt: "New request (student)"
  - src: "/images/stiplog/student-account.png"
    alt: "Account (student)"
  - src: "/images/stiplog/mail-delivery.png"
    alt: "E-mail delivery overview"
  - src: "/images/stiplog/admin-login.png"
    alt: "Login (admin)"
  - src: "/images/stiplog/admin-dashboard.png"
    alt: "Dash board (admin)"
  - src: "/images/stiplog/admin-automatic-grants.png"
    alt: "Automatic grants (admin)"
  - src: "/images/stiplog/admin-nominations.png"
    alt: "Nominations (admin)"
  - src: "/images/stiplog/admin-students.png"
    alt: "Students (admin)"
  - src: "/images/stiplog/admin-grant-program-create.png"
    alt: "Grant program creation (admin)"
---

**StipLog** is a web-based platform for managing and tracking scholarships and grants. The platform is divided into three parts: a [student portal](#student-portal), an [admin console](#admin-console), and a shared [backend API](#backend-api).

The entire project was developed by a four-member team as part of the course *Fundamentals of Web Development and Markup Languages* at FI MU.

### Student Portal

This section of the **StipLog** platform is designed primarily for students to **track the status** of their submitted applications, view available scholarship programs, and submit **new scholarship applications**.

Students access the application using an account created by an administrator. They cannot register them themselves. Nevertheless, they can modify their details within their **profile settings**. If a student forgets their password, they can use the **password reset** feature, which sends an email containing a link to a page where a new password can be set.

### Admin Console

In this web application, administrators can manage submitted applications and student records. The **dashboard** provides an overview for a specific period (semester), categorized by application status: *pending*, *rejected*, and *accepted*. Additionally, a summary of the total and remaining budget for the given period is displayed.

The **automatic grants** tab displays applications for merit-based scholarships, which are generated automatically based on a student's grade point average and the number of completed exams. Students must complete all required exams for an application to be generated. Eligibility criteria are verified daily. Administrators can review and accept these applications within this section.

Another useful feature of the **StipLog** admin panel is the **nominations** system. Here, administrators can nominate a student for a research or project-based grant. The nomination appears in the student portal, where the student can either accept or decline it.

In addition to managing scholarship applications, the platform includes an overview of all registered **students**. To streamline the process of adding students, there is an option to import student data from an **Excel** file.

Finally, administrators can manage scholarship programs. While these programs remain active across multiple periods, their budgets are tied to specific timeframes.

### Backend API

The core foundation of the entire **StipLog** platform is the backend API, which houses all the business logic shared between the **Student Portal** and the **Admin Console**. This includes, in particular, functions for user authentication, student data import, application management, and much more. The API is built using *GraphQL* and interacts with a *PostgreSQL* database via the *Prisma* ORM.

The entire API can be easily launched using *Docker*, alongside services for storing uploaded files (*MinIO*), handling email communication (*Mailhog*), and managing the database (*Adminer*).

> *Note*: Email communication takes place exclusively in a local environment via the Mailhog platform. No emails are sent to actual email addresses.

### Team Work Distribution

As previously mentioned, the project was developed by a four-member team. We divided the workload evenly based on our assigned roles. One team member developed the *Admin Console*, while another built the *Student Portal*. The remaining team member and I shared the responsibility for the *Backend API*. I believe we worked very well together as a team, and the development process proceeded smoothly, without any issues.
