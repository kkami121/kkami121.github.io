import type { Content } from './types';

const en: Content = {
  meta: {
    title: 'Gwiyeol Park — Full-stack Developer Portfolio',
    description:
      'Portfolio of Gwiyeol Park, a full-stack developer who defines problems alongside business teams and owns delivery from planning to operations.',
  },
  nav: [
    { id: 'top', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'featured', label: 'Work' },
    { id: 'archive', label: 'Archive' },
    { id: 'lab', label: 'Lab' },
    { id: 'stack', label: 'Stack' },
    { id: 'timeline', label: 'Career' },
  ],
  ui: {
    skipToContent: 'Skip to content',
    themeLight: 'Switch to light mode',
    themeDark: 'Switch to dark mode',
    langSwitch: '한국어로 보기',
    viewDetail: 'View details',
    close: 'Close',
    all: 'All',
    status: { done: 'Done', wip: 'In progress', planned: 'Planned' },
    detail: {
      challenge: 'Problem',
      solution: 'Solution',
      problem: 'Context · Problem',
      role: 'Role',
      period: 'Period',
      operation: 'Operation',
      features: 'Key features',
      techPoints: 'Technical highlights',
      results: 'Outcome',
      stack: 'Tech stack',
      roadmap: 'In design · AX team',
    },
    imagePlaceholder: 'Screenshot placeholder',
    archiveCols: { no: 'No.', project: 'Project', org: 'Context', stack: 'Stack', result: 'Outcome' },
    backToTop: 'Back to top',
    home: 'Home',
    contactCta: "Let's talk",
    menu: 'Menu',
    sectionNav: 'Sections',
    privateRepo: 'Private',
    comingSoon: 'Coming soon',
    year: 'Year',
    architecture: 'Architecture overview',
    targetArchitecture: 'Target architecture — solid parts run today, dashed parts are in design or planned',
    screens: 'Screen mockups',
    mockupNote: 'Simplified redraws of the screen layouts, with no real data.',
  },

  hero: {
    status: 'Full-stack developer · currently employed',
    greeting: "Hi, I'm Gwiyeol",
    name: 'Gwiyeol Park',
    role: 'Full-stack Developer · Java/Spring · Python/FastAPI · AI/AX',
    headline: ['Scattered work,', 'one system.'],
    highlight: 'one system',
    intro:
      'A developer who finds what slows people down, proposes the fix, and owns it from planning through development, deployment and operations. I have built business systems with Java/Spring and an internal data platform with Python (FastAPI). Now on the AX (AI transformation) team, I am connecting that data to generative AI and a local LLM, and growing into an AI developer.',
    statement: {
      lines: [
        [{ t: 'Find the ' }, { t: 'friction', note: 'ITSM, proposed after watching spreadsheets and email threads' }, { t: ',' }],
        [{ t: 'own it ' }, { t: 'to the end', note: 'Planning to deployment, operations and handover' }, { t: ',' }],
        [{ t: 'automate', note: 'HR sync and leaver access revocation on schedulers' }, { t: ' the rest.' }],
      ],
      hint: 'Point at the underlined words',
    },
    metrics: [
      { value: 90, suffix: '%↓', label: 'less spreadsheet work', note: 'Order & sales status moved into ERP' },
      { value: 50, suffix: '%↓', label: 'fewer approval delays', note: 'SSO mobile e-approval' },
      { value: 60, suffix: '%↑', label: 'faster fabric inspection', note: 'Tablet tool at overseas plants' },
      { value: 60, suffix: '+', label: 'ITSM tickets / month', note: 'Single help-desk channel' },
    ],
    cta: { about: 'About me', work: 'See my work', email: 'Email', github: 'GitHub', resume: 'Résumé PDF', blog: 'Blog' },
  },

  about: {
    label: 'About',
    title: 'I look for the friction first',
    paragraphs: [
      'I am a full-stack developer who finds what slows business teams down, proposes a system, defines it with them, and then carries it through development, deployment, operations and handover on my own.',
      'At SHINWON, an apparel manufacturing and export company, I single-handedly build and run the ITSM, FAQ, training-video and manual portal, as well as a department data platform. In the company-wide SAP migration, I contributed to the integrated IT portal (meeting rooms, notifications, calendar), AWS infrastructure, and data migration.',
      'I joined the AX (AI transformation) team as the company stepped up its move to AI. I am designing a way for anyone to ask about and find company data in natural language, connecting generative AI and a local LLM through MCP to the data platform I built.',
      'I started on Java/Spring and have since worked across Python (FastAPI), React, Docker and AWS. Building on my experience of bringing scattered work and data into one system, I am now becoming a developer who puts AI to use in everyday work.',
    ],
    facts: [
      { k: 'Now', v: 'SHINWON AX team · joined 2023.02' },
      { k: 'Core', v: 'Java · Spring · Python (FastAPI) · PostgreSQL' },
      { k: 'Focus', v: 'Generative AI · Local LLM · MCP' },
      { k: 'Running', v: 'ITSM · 5 data platforms, solo' },
      { k: 'Domain', v: 'Apparel manufacturing & export · ERP/MES · SAP migration' },
      { k: 'Certs', v: 'Engineer Information Processing · SQLD' },
      { k: 'Education', v: 'B.S. Computer Science, Kangwon National University' },
    ],
  },

  lessons: {
    label: 'Lessons',
    title: 'What the work taught me',
    intro:
      'Systems succeed or fail on the standards and structure that come before the code — and on how they are run after it ships.',
    groups: [
      {
        title: 'From the new ERP (SAP) rollout',
        items: [
          {
            title: 'Master data comes first',
            body: 'When employee data, org changes and permissions are unstable, every screen and approval built on top of them wobbles too. Screens and features can be fixed later, but data that piles up on the wrong foundation is hard to undo. I learned to decide what the source of truth is, and who owns it, before building anything.',
          },
          {
            title: 'Integration style decides operational quality',
            body: 'Middleware such as EAI helps standardization but adds failure points and latency; direct DB-to-DB integration is fast but tightly coupled. There was no answer that fit every case; each interface had to be chosen by latency needs, blast radius and data ownership. I learned that operations stay stable only when you assume every interface will fail someday and design a way to notice quickly when it does.',
          },
          {
            title: 'Settle roles and “done” early',
            body: 'In a project shared by several teams and vendors, the work that sits on the boundary between roles is the easiest to drop. So it mattered to split each task into who decides, who builds and who checks, and to agree on what "done" means before starting. I learned that R&R is not a line that divides blame, but a promise to finish together without anything falling through.',
          },
          {
            title: 'One door for every question',
            body: 'Right after a system go-live, questions scattered across email, chat and phone mean the same answers get repeated and no history is kept. Once questions came through a single channel, they stopped being tasks to close and became data showing what was inconvenient. I learned that turning frequent questions into manuals and FAQ so people can help themselves is a more fundamental fix than answering faster.',
          },
        ],
      },
      {
        title: 'From working with AI tools',
        items: [
          {
            title: 'AI brings speed; responsibility stays with me',
            body: 'AI has made writing code much faster. But what we needed was not code; it was a service people could actually use, and the same AI produced different results depending on how well the person using it understood the work. Deciding what to build, judging how to build it and understanding how it runs were still human work. I learned that AI is not magic that lets you skip understanding development, but a tool that is only as powerful as your understanding. So the faster I move, the more carefully I check, and I own the result to the end.',
          },
          {
            title: 'AI adoption is led, not waited for',
            body: 'Bringing in good AI tools did not make people use them on their own. Someone had to move first and show where and how to use them. For teams, colleagues\' use cases and training created the "I could try this too" moment; for leadership, cost and time saved in numbers gave a reason to invest. I learned that spreading AI is not handing out tools, but giving people a reason to move and a direction to go.',
          },
        ],
      },
    ],
  },

  strengths: {
    label: 'Strengths',
    title: 'Core strengths',
    items: [
      {
        title: 'Find the friction, propose first',
        body: 'Rather than waiting for requests, I look for friction first in the spreadsheets, email flows and floor routines teams already use.',
        proof: ['Proactive', 'ITSM'],
      },
      {
        title: 'Own it end to end',
        body: 'Planning, DB design, backend and frontend, through Docker · Nginx delivery and operations — I own the whole process myself.',
        proof: ['FullStack', 'DevOps'],
      },
      {
        title: 'Automate the repetitive',
        body: 'Repetitive work people used to handle by hand — department mapping, admin permissions, email notifications — now runs on schedulers.',
        proof: ['Scheduler', 'Email30%↓'],
      },
      {
        title: 'Connect scattered systems',
        body: 'With SSO from the integrated IT portal, people get into the in-house ERP, ITSM and data platforms without logging in separately.',
        proof: ['SSO', 'OneLogin'],
      },
      {
        title: 'Build fast, keep it running',
        body: 'Using generative AI, I built a data platform made of five platforms and a four-module ITSM (requests, manuals, FAQ, training videos) in four and a half months, and I run them myself.',
        proof: ['4.5Months', 'SelfRun'],
      },
      {
        title: 'Put AI to work',
        body: 'I built a Copilot agent grounded in ITSM, manuals and FAQ, so employees can ask common questions in one place, in plain language, and get answers right away.',
        proof: ['Copilot', 'InternalQ&A'],
      },
    ],
  },

  featured: {
    label: 'Selected Work',
    title: 'Featured projects',
    intro: 'Internal screens cannot be shown as-is, so each project is presented with mockups that follow the real layouts with all data removed.',
    items: [
      {
        id: 'itsm',
        no: '001',
        title: 'ITSM System Renewal',
        summary: 'One front door for IT requests, manuals, FAQ and training videos after the SAP migration',
        period: '2026.04 – ongoing',
        operation: 'Launched in 2026.10; now in operation and maintenance',
        org: 'SHINWON · SAP migration',
        role: 'Solo dev & ops',
        diagram: 'itsm',
        screens: ['itsm', 'manual', 'faq', 'video'],
        challenge: 'IT requests scattered across email, chat and phone; the same questions again and again; no record of what was done',
        solution: 'One ITSM for every request, with manuals, FAQ and training videos in the same place and carried through to Copilot as its knowledge source',
        problem:
          'IT questions used to come in through email, chat and phone, so the same questions kept coming back and nothing was recorded. Manuals, FAQ and training videos were scattered too, which made self-service hard. In step with the SAP migration, I brought every request into one ITSM, gathered the self-service material in the same place, and carried it through to a Copilot agent as its knowledge source.',
        roleDetail:
          'Owned everything from requirements to design, development, deployment and operations. I designed four modules — requests, manuals, FAQ and training videos — on one Spring Boot app, storing data in PostgreSQL and attachments in S3, and kept background work such as notifications and batch jobs out of the user request path. I also set up the Docker · Nginx deployment and deploy script.',
        features: [
          'Portal SSO (JWT) — no separate login',
          'ITSM requests: status flow from submit → accept → answer → follow-up, multiple CCs, status statistics',
          'Mail alerts: to the owner when a request is filed, and to the requester and CCs on answers',
          'Mail links: open the request straight from the notification email',
          'Manuals: grouped by system and business area, a process map that jumps straight to the right manual page, full-text search, automatic versioning on revision',
          'FAQ: search-first list, rich-text editor, public viewer used as a Copilot knowledge source',
          'Training videos: automatic background encoding on upload, multilingual subtitles (.vtt), chapter markers',
          'ITSM requests, manuals and FAQ exported to PDF and uploaded to SharePoint (Copilot knowledge source)',
        ],
        techPoints: [
          'All four modules share one data layer (PostgreSQL + AWS S3), so users, permissions and attachments are built once and each module focuses on its own feature',
          'Every request passes authentication and permission checks in one place — a single entry point',
          'Mail is sent asynchronously (@Async) after the transaction commits, so a mail outage never rolls back request processing',
          'Knowledge loop: a daily scheduler turns the latest data into PDFs on SharePoint, which Copilot reads — Copilot never calls the ITSM API, so there is no load on or permission exposure of the live system',
          'Linearized (Fast Web View) PDFs + HTTP Range (206) streaming show the first page of a 128-page manual instantly; a local disk cache sits in front of S3 and rebuilds in the background',
          'PDFBox merges manuals and generates bookmarks and internal links automatically',
          'Server-side whitelist HTML sanitization protects the FAQ editor against XSS',
          'FFmpeg re-encoding runs in the background, decoupling upload response time from transcoding',
        ],
        results: [
          '3 request channels → 1',
          '60+ requests / month',
          'Auto alerts at every step',
          'Copilot integration for plain-language answers',
        ],
        stack: ['Spring Boot', 'Java 17', 'MyBatis', 'PostgreSQL', 'Vanilla JS', 'Docker', 'Nginx', 'AWS S3', 'AWS EC2', 'JWT SSO', 'PDFBox', 'FFmpeg'],
      },
      {
        id: 'meeting',
        no: '002',
        title: 'Room Booking · Calendar · Work Alerts',
        summary: 'Room booking, a shared company calendar and alerts from every system, inside the integrated IT portal',
        period: '2026.08–11',
        org: 'SHINWON · SAP migration · IT portal',
        role: 'Sole developer',
        operation: 'In operation inside the integrated IT portal',
        diagram: 'meeting',
        screens: ['meeting', 'portal'],
        challenge: 'Booking that only reserved a room, meeting notices chased by hand over email, paper desk calendars bought every year and kept separately by each team, and alerts scattered across systems',
        solution: 'Name attending teams and people and the booking reaches them by mail, the IT portal calendar and work alerts; desk calendars replaced by an online calendar with personal events shared to teams and colleagues, the company schedule, entity closures and other countries’ holidays; every alert, from PLM, SAP, SRM, MES to ITSM, in one place',
        problem:
          'The old room system could only reserve an empty room, so whoever booked it had to tell each attendee by email. Company schedules lived on paper desk calendars bought every year and kept separately by each team, and entity closures and overseas holidays had to be tracked by hand. Alerts from PLM, SAP, SRM and MES stayed inside each system, so people had to log in to each one to check. When the SAP migration brought a new integrated IT portal, I used the move of room booking to redesign it so schedules and alerts could be seen in one place.',
        roleDetail:
          'Designed and built room booking, the shared calendar and work alerts inside the integrated IT portal on my own. Room hierarchy, booking, conflict check and calendar are separate Spring MVC modules, and attending teams and people are attached to a booking so it flows on to mail, the IT portal calendar and work alerts. Scheduled work such as the 15-minute reminder and holiday sync runs outside the user request path, and I migrated booking data from the previous system into the new room hierarchy.',
        features: [
          'Attending teams and people: a booking sends mail and a work alert 15 minutes before and is added to the calendar automatically',
          'Calendar: register personal events and share them with teams or colleagues so they appear on their calendars too; the company schedule, entity closures and other countries’ holidays on the same screen, replacing the desk calendars bought every year',
          'Unified work alerts: alerts from PLM, SAP, SRM, MES and others, plus room booking, ITSM and the data platform, in one place',
          'Room hierarchy: browse a factory › zone › room tree, on web and mobile',
          'Booking types: regular / buyer / recurring (daily·weekly) / participation, with a per-occurrence conflict check before saving',
          'Work alert and email 15 minutes before each meeting, public-holiday sync for overseas entities, access through integrated IT portal SSO',
        ],
        techPoints: [
          'Attending teams and people are linked to the booking itself, so saving it creates the mail, calendar entry and work alert together and the organizer has nothing to announce',
          'Work alerts act as one company-wide inbox: room booking, ITSM and the data platform, and alerts from PLM, SAP, SRM and MES, on the same screen',
          'The reminder scheduler runs on every server, but only the one that wins a DB lock sends, so each reminder goes out exactly once across servers',
          'Recurring bookings are expanded into occurrences before saving; every occurrence is checked for overlap and the save is rejected on conflict',
          'Reminders and holiday sync run as scheduled jobs outside the request path, so they never slow the booking screens',
          'One-off migration of the previous system’s bookings into the factory · zone · room hierarchy',
        ],
        results: ['Meeting notices automated (mail · calendar · alerts)', 'Yearly desk-calendar purchase ended', 'Every system’s alerts in one place', 'Zero duplicate sends'],
        stack: ['Spring MVC', 'JSP', 'PostgreSQL', 'AWS S3', 'AWS EC2', 'SSO'],
      },
      {
        id: 'platform',
        no: '003',
        title: 'Data Platform',
        summary: 'An internal platform that unifies department data and puts AI to work',
        period: '2026.07–',
        org: 'SHINWON · New build',
        role: 'Solo dev & ops',
        operation: 'Platforms live; run and extended solo',
        diagram: 'platform',
        screens: ['cns', 'people', 'plan', 'ai', 'systemUsage'],
        screensBelow: ['cnsCheck', 'peopleOrders', 'planDist', 'aiEnterprise', 'systemSso'],
        challenge: 'Department data scattered across spreadsheets and email, including compliance records from own and subcontract factories; no change history; HR information that was inconsistent and kept in spreadsheets',
        solution: 'Five platforms (four for departments + an admin console) on one shared core, hourly SAP HR sync, and change history recorded automatically by DB triggers',
        platforms: [
          {
            name: 'Compliance',
            problem: 'Compliance records from own and subcontract factories arrived as image attachments and spreadsheets, checked one by one',
            solution: 'Factories enter data directly; alerts run automatically from that data; AI compliance checks planned next',
            detail:
              'Compliance records from own and subcontract factories came in as separate attachments such as images, and as spreadsheets, and items like expiries and missing submissions had to be chased one by one. Factories now log in and enter the data themselves, and expiry and missing-submission alerts go out automatically based on what they enter. The next step, already in preparation, is automating compliance checks with AI.',
          },
          {
            name: 'People',
            problem: 'Personnel orders, org chart and HR data kept in spreadsheets; every hire, exit and change updated by hand in each system',
            solution: 'Linked to SAP HR so data and history update automatically; each user’s SAP, PLM and SRM accounts and permissions shown with ERP data on one screen',
            detail:
              'Personnel orders, the org chart and HR data were kept in spreadsheets, so every hire, exit or change had to be sorted out by hand and applied to each system manually. Linking to SAP HR data now keeps HR information up to date automatically, and system data follows the history of hires, exits and changes. With the new ERP, each user’s SAP, PLM and SRM IDs and permissions are shown alongside ERP data on one screen, so errors and gaps can be spotted right away.',
          },
          {
            name: 'Business planning',
            problem: 'Templates, versions, reviews and extra requests all went by email, so the team could not manage them together',
            solution: 'Distribution to review in one system, with the data kept in a DB for analysis',
            detail:
              'Plan templates such as profit plans, key strategies and expense plans were emailed out by the person in charge and tracked separately, which made it hard for the team to see and manage the same material together. Finding the latest version, asking for a review or requesting additional material all meant another round of email. The work now runs in the system: templates are distributed per round and stage, submissions and reviews are kept in one place, and the team handles version checks, review requests and extra-material requests inside the system. The plan data that builds up is stored in a database, with the goal of using it for analysis and statistics.',
          },
          {
            name: 'AI',
            problem: 'The Enterprise admin console showed no use cases or ROI, and AI tools used by individual teams were tracked separately',
            solution: 'A company-wide AI dashboard with usage, use cases and ROI in one place',
            detail:
              'The ChatGPT Enterprise admin console is built for admin work such as adjusting credits and setting up groups, so executives and users could not see what actually matters to them: which work AI is used for, how, and what it returns on the investment. I aggregated usage through the official API and built a web app where use cases and savings are shared alongside it. AI tools that individual teams such as development and R&D use separately are registered and counted the same way, so the app shows all AI use in the company in one place.',
          },
          {
            name: 'System',
            solution: 'One admin console for every platform: access, common codes, alert rules and usage history',
            detail:
              'An admin-only console that keeps operations in one place even as the number of platforms grows to five. SSO access and roles by department and person, external accounts, common codes and alert rules per platform are all managed here. Every access change is recorded with who made it and when, and usage history by platform and screen shows which features people really use. When a new department platform is added, its access and alerts are managed the same way.',
          },
        ],
        problem:
          'Department data lived in spreadsheets, email and attachments, with scattered versions and no change history, and people had to chase every item and apply changes to systems by hand. Each platform solved its own part of that:',
        roleDetail:
          'Designing, building and running a shared foundation and five department platforms alone. Five React apps each use their own FastAPI module, and every module shares a core of authentication, permissions, common codes, notification rules and i18n, plus PostgreSQL and S3. SAP HR sync and alerts run as hourly jobs outside the user request path.',
        features: [
          'Five platforms (Compliance / Business Planning / People / AI / System) on a shared login, permission and common-code base',
          'System: one admin console for every platform — platform usage history (who used which screen when, with trends and rankings), common codes per platform, SSO access, external access accounts, platform notification rules and an access-change history',
          'Compliance: own and subcontract factories enter compliance data directly — factory profiles, document vault with expiry alerts, environment, checklists and audits, a per-factory status dashboard scoped by permission; AI compliance checks planned',
          'Business planning: plan templates once exchanged by email (profit plans, key strategies, expense plans, shared-cost allocation) distributed per round and stage, with submission and review in one place — version checks, review requests and extra-material requests in the system, an organization × stage dashboard, and the data stored for analysis and statistics',
          'People: personnel orders, org chart and HR data moved from spreadsheets to a system linked to SAP HR — org, employees, org chart, orders and company calendar; hires, exits and changes applied automatically; each user’s SAP, PLM and SRM accounts and permissions shown with ERP data on one screen',
          'AI: a company-wide AI dashboard — ChatGPT Enterprise usage, use-case sharing (likes, comments) with per-case savings and ROI, and AI tools used by individual teams registered into the same statistics',
          'Hourly automatic alerts for deadlines, document expiry and missing submissions; rule-based notification bell; Korean/English UI',
        ],
        techPoints: [
          'Independent FastAPI module per platform on a shared core (auth, RBAC, common codes, notification rules, i18n), so a new department reuses the core as is',
          'HR sync loop: every hour, SAP HR data is pulled, hires, moves and exits are recorded, and leavers’ access is cleaned up automatically; an advisory lock guarantees a single run',
          'DB triggers record change history automatically, so history never depends on application code',
          'One SSO login reaches every platform; role-based menus and permissions are managed in the shared core',
          'Zero-downtime migration of attachments to AWS S3, with signed URLs for access control',
          'The AI module calls the ChatGPT Enterprise Compliance API only from the server to collect data, so the key never reaches the browser',
        ],
        results: ['5 platforms in 4.5 months · SSO from the IT portal', 'Excel & email → direct input', 'Hourly SAP HR sync · auto history', 'Plan data in one place · in a DB', 'All company AI use in one view'],
        stack: ['FastAPI', 'Python', 'React', 'TypeScript', 'PostgreSQL', 'AWS S3', 'AWS EC2', 'Docker', 'Nginx', 'JWT SSO'],
        roadmapTitle: 'AI that finds and answers from company data',
        roadmap: [
          {
            title: 'Data AI can read',
            short: 'Documents kept as Markdown, found by vector search',
            detail: 'Turn scattered documents into Markdown and index them as vectors, searchable alongside work data. Coverage extends to all head-office departments and overseas entities.',
          },
          {
            title: 'Connected through MCP',
            short: 'Only what each user may see reaches AI',
            detail: 'AI looks up work data and documents through MCP, which checks SSO permissions and security levels and passes on only what is allowed.',
          },
          {
            title: 'Generative AI + local LLM',
            short: 'General work and sensitive data handled separately',
            detail: 'GPT Enterprise for general work, an in-house local LLM for sensitive data.',
          },
          {
            title: 'From questions to automation',
            short: 'From asking and finding to repetitive checks and reviews',
            detail: 'Start with asking about company data in natural language, then take on repetitive work such as checks and reviews.',
          },
        ],
      }
    ],
  },

  archive: {
    label: 'Archive',
    title: 'More projects',
    intro: 'Systems I designed, built and ran at work.',
    categories: {
      work: 'Professional',
      personal: 'Personal projects',
    },
    items: [
      { id: 'reverse-billing', category: 'work', status: 'done', title: 'Reverse-invoicing automation', summary: 'Designed and built the reverse-billing workflow', org: 'SHINWON · SAP migration', stack: ['E-invoice API'], result: 'Manual work automated' },
      { id: 'sso-portal', category: 'work', status: 'done', title: 'Teams auth · SSO access', summary: 'One login via Teams authentication and SSO for internal systems', org: 'SHINWON · SAP migration', stack: ['SSO', 'JWT', 'MS Teams'], result: 'One login for internal systems' },
      { id: 'sap-support', category: 'work', status: 'done', title: 'SAP migration support', summary: 'AWS infrastructure, data migration (incl. S3), five SAP/IT portal user manuals', org: 'SHINWON · SAP migration', stack: ['AWS', 'S3', 'SAP integration'], result: 'Data migration · AWS infrastructure' },
      { id: 'copilot', category: 'work', status: 'done', title: 'Copilot agent for internal Q&A', summary: 'Latest ITSM, manual and FAQ content exported as PDFs as the knowledge source', org: 'SHINWON · AI', stack: ['MS Copilot', 'SharePoint'], result: 'AI self-service answers in place' },
      { id: 'sso-approval', category: 'work', status: 'done', title: 'SSO mobile e-approval', summary: 'Approvals in Teams and on mobile, built with partner teams', org: 'SHINWON · Legacy ERP', stack: ['SSO', 'MS Teams', 'WebSquare'], result: '50%↓ approval delay' },
      { id: 'order-status', category: 'work', status: 'done', title: 'Order & sales status', summary: 'Turned spreadsheets a business team compiled by hand into ERP inquiry menus', org: 'SHINWON · Legacy ERP', stack: ['WebSquare', 'Oracle'], result: '90% less spreadsheet work' },
      { id: 'order-cost', category: 'work', status: 'done', title: 'Order cost status', summary: 'Expense plans and actual spend vs. sales per sales department, as an ERP inquiry menu', org: 'SHINWON · Legacy ERP', stack: ['WebSquare', 'Oracle'], result: 'Manual compiling eliminated' },
      { id: 'smv', category: 'work', status: 'done', title: 'SMV & production efficiency dashboard', summary: 'SMV calculation and visualization by entity, line and product', org: 'SHINWON · Legacy ERP', stack: ['WebSquare', 'Oracle'], result: 'Email back-and-forth eliminated' },
      { id: 'fabric', category: 'work', status: 'done', title: 'Fabric inspection app', summary: 'Tablet tool for on-the-spot inspection input', org: 'SHINWON · Overseas MES', stack: ['Tablet UI', 'Nexacro', 'Oracle'], result: '60%↑ speed' },
      { id: 'needle', category: 'work', status: 'done', title: 'Needle inventory & tracking', summary: 'QR ID-card based issue/return history', org: 'SHINWON · Overseas MES', stack: ['QR', 'Nexacro', 'Oracle'], result: '100% digital' },
      { id: 'hy-ai', category: 'work', status: 'done', title: 'AI video inventory recognition', summary: 'Planned and built video-based inventory recognition; dataset built with Roboflow', org: 'hy internship', year: '2022', stack: ['YOLOv5', 'OpenCV', 'Roboflow'], result: '87% recognition' },
      { id: 'mirae', category: 'work', status: 'done', title: 'Customer classification model', summary: 'Large real-world data preprocessing; compared and tuned random forest, logistic and boosting models', org: 'Mirae Asset Life internship', year: '2022', stack: ['Python', 'scikit-learn'], result: 'F1-score 0.98' },

      { id: 'zupgo', category: 'personal', status: 'wip', private: true, title: 'Zupgo', summary: 'A plogging app where litter you pick up wins map territory. Photo proof, GPS tracks and capture, built solo', org: 'Personal project', stack: ['Expo', 'React Native', 'TypeScript', 'Supabase', 'MapLibre', 'TanStack Query'], result: 'Idea → design → build, MVP solo', media: '/images/projects/zupgo-{w}.webp' },
      { id: 'showcase-site', category: 'personal', status: 'wip', private: true, title: 'Waypoints', summary: 'A static site that presents the projects I build as MDX write-ups. Content structure through Docker and Nginx self-hosting, set up myself', org: 'Personal project', stack: ['Astro', 'MDX', 'Tailwind CSS', 'Docker', 'Nginx'], result: 'One MDX file → a new project page', media: '/images/projects/waypoints-{w}.webp' },
      { id: 'photobooth', category: 'personal', status: 'done', title: 'Pic Moment photo booth', summary: 'A four-cut photo booth that runs in the browser with no install. A WebGL shader adds film tones, and two people far apart can each shoot half and join them by link', org: 'Personal project · self-hosted on Docker', stack: ['Next.js 15', 'React 19', 'TypeScript', 'WebGL', 'Canvas', 'MediaDevices API', 'MediaRecorder', 'IndexedDB', 'Docker'], result: '9 themes · 8 film tones · 11 languages', links: [{ label: 'GitHub', href: 'https://github.com/kkami121/pic-moment' }], media: '/images/projects/photobooth-{w}.webp' },
      { id: 'invitation', category: 'personal', status: 'done', title: 'Card invitation', summary: 'A mobile invitation shared by link. From an hour before the event, guests\' locations stream live to a map via Geolocation and SSE', org: 'Personal project · self-hosted on Docker + Caddy', stack: ['Next.js 14', 'React', 'TypeScript', 'SSE', 'Geolocation API', 'Leaflet', 'sharp', 'Docker', 'Caddy'], result: 'Live location sharing · 11 themes · 11 languages', links: [{ label: 'GitHub', href: 'https://github.com/kkami121/card-invitation' }], media: '/images/projects/invitation-{w}.webp' },
      { id: 'roulette', category: 'personal', status: 'done', title: 'Physics roulette', summary: 'A 3D draw app: drop a ball on a wooden wheel to pick an entry. A fair random draw sets the winner, and the ball is steered to it', org: 'Personal project', stack: ['TypeScript', 'Three.js', 'Vite', 'Docker', 'Nginx'], result: '3D physics: gravity, friction, collisions', links: [{ label: 'GitHub', href: 'https://github.com/kkami121/roulette-physics' }], media: '/images/projects/roulette.webp' },
      { id: 'code-analyzer', category: 'personal', status: 'done', title: 'Code Analyzer', summary: 'Static analyzer for Java and Python: hand-written parser, 29 quality and security rules, clone detection', org: 'Personal project · on JitPack', stack: ['Java 8+', 'Zero dependency', 'Docker'], result: '4.7M lines of JDK 17, 0 crashes · ~280k lines/s', links: [{ label: 'GitHub', href: 'https://github.com/kkami121/Compiler_in_Java' }] },
      { id: 'homelab-monitor', category: 'personal', status: 'planned', title: 'Home server monitoring dashboard', summary: 'Container status, resources and deploys of my servers on one screen, with a messenger alert on failure', org: 'Personal project', stack: ['FastAPI', 'React', 'Docker'], result: 'Goal: server health on one screen' },
      { id: 'subscription-tracker', category: 'personal', status: 'planned', title: 'Subscription payment tracker', summary: 'Reads payment emails to collect subscriptions and billing dates, with a reminder the day before each charge', org: 'Personal project', stack: ['Expo', 'React Native', 'Supabase'], result: 'Goal: no more forgotten subscriptions' },
      { id: 'local-doc-ai', category: 'personal', status: 'planned', title: 'Local document AI assistant', summary: 'Ask a local LLM about my own PDFs and notes without sending them anywhere. Each answer cites its source', org: 'Personal project', stack: ['FastAPI', 'pgvector', 'Ollama', 'React'], result: 'Goal: AI search with no data sent out' },
      { id: 'reverse-tax-invoice', category: 'personal', status: 'done', title: 'Reverse e-tax invoicing', summary: 'A web system where the buyer drafts the tax invoice, sends it for supplier approval and tracks its status. Public demo with mock data', org: 'Personal project', stack: ['Java 17', 'Spring Boot 4', 'MyBatis', 'PostgreSQL', 'JavaScript', 'Docker'], result: 'Blocks duplicates · tracks lost replies', links: [{ label: 'GitHub', href: 'https://github.com/kkami121/reverse-tax-invoice-demo' }], media: '/images/projects/reverse-tax-invoice-{w}.webp' },
    ],
  },

  lab: {
    label: 'Lab',
    title: 'Personal projects',
    intro: 'Projects I took end to end on my own, from the idea through design, build and deployment.',
  },

  stack: {
    label: 'Stack',
    title: 'Tech stack',
    tiers: [
      {
        name: 'Strong',
        caption: 'What I use every day',
        groups: [
          { label: 'Backend', items: ['Java', 'Spring Boot', 'Spring MVC', 'MyBatis', 'Python (FastAPI)'] },
          { label: 'Frontend', items: ['JavaScript', 'React'] },
          { label: 'Database', items: ['PostgreSQL', 'Oracle'] },
        ],
      },
      {
        name: 'Experienced',
        caption: 'Built and operated in projects',
        groups: [
          { label: 'Frontend', items: ['TypeScript', 'WebSquare'] },
          { label: 'Infra', items: ['Linux', 'Docker / Compose', 'AWS (S3 · EC2)', 'Nginx', 'Tomcat'] },
          { label: 'Integration', items: ['SSO / JWT', 'SAP'] },
        ],
      },
      {
        name: 'Also',
        caption: 'Tools I reach for when needed',
        groups: [
          { label: 'AI', items: ['Claude Agent SDK', 'ChatGPT Enterprise Compliance API'] },
          { label: 'Web graphics', items: ['anime.js', 'Three.js'] },
          { label: 'Design · collab', items: ['Figma', 'Notion'] },
          { label: 'VCS · CI', items: ['Git (GitHub · GitLab)', 'Jenkins'] },
          { label: 'Dev tools', items: ['VS Code', 'IntelliJ IDEA'] },
        ],
      },
    ],
  },

  timeline: {
    label: 'Career',
    title: 'Career timeline',
    items: [
      { period: '2027.01 — Present', title: 'SHINWON · AX (AI Transformation) team', body: 'Company-wide data platform development,\nMCP-based natural-language access to company data (generative AI and local LLM), in design', kind: 'work' },
      { period: '2023.02 — 2026.12', title: 'SHINWON · System Innovation', body: 'Legacy ERP (WebSquare) development & operations, on-site MES development at overseas plants,\nSAP migration (integrated IT portal, AWS, data migration), solo development & operation of ITSM and the data platform', kind: 'work' },
      { period: '2022.08 — 2022.12', title: 'hy · Platform Development intern', body: 'Planned and built a YOLOv5/OpenCV video-based inventory solution, 87% recognition', kind: 'intern' },
      { period: '2022.06', title: 'Engineer Information Processing (KR)', body: '', kind: 'cert' },
      { period: '2022.05 — 2022.06', title: 'Mirae Asset Life · Data Analytics intern', body: 'Customer classification model, F1-score 0.98', kind: 'intern' },
      { period: '2021.07', title: 'SQLD (SQL Developer)', body: '', kind: 'cert' },
      { period: '2019.06 — 2019.08', title: 'NEXTERS 15th · Developer', body: 'Developer & designer community', kind: 'activity' },
      { period: '2017.03 — 2018.03', title: 'LIKELION 6th', body: 'Web development training & projects', kind: 'activity' },
      { period: 'Graduated', title: 'Kangwon National University, Computer Science', body: '', kind: 'edu' },
    ],
  },

  contact: {
    label: 'Contact',
    title: "Let's work together",
    body: 'Open to hiring and collaboration inquiries. Email is the best way to reach me.',
    next: 'Next ::: Your Project',
    footer: 'Designed and built by me. Vite · React · Tailwind CSS · anime.js',
  },
};

export default en;
