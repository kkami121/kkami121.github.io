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
      problem: 'Context · Problem',
      role: 'Role',
      features: 'Key features',
      techPoints: 'Technical highlights',
      results: 'Outcome',
      stack: 'Tech stack',
    },
    imagePlaceholder: 'Screenshot placeholder',
    archiveCols: { no: 'No.', project: 'Project', org: 'Context', stack: 'Stack', result: 'Outcome' },
    backToTop: 'Back to top',
    boardMode: 'Open board mode',
    home: 'Home',
    contactCta: "Let's talk",
    menu: 'Menu',
    sectionNav: 'Sections',
    comingSoon: 'Coming soon',
    year: 'Year',
    architecture: 'Architecture overview',
    screens: 'Screen mockups',
    mockupNote: 'Mockups traced from the real screen layouts. No real data — names, emails, IDs, meeting titles or figures — is included.',
  },

  hero: {
    status: 'Currently at SHINWON · System Innovation',
    greeting: "Hi, I'm Gwiyeol",
    name: 'Gwiyeol Park',
    role: 'Full-stack Developer · Java/Spring backend',
    headline: ['Scattered work,', 'one system.'],
    highlight: 'one system',
    intro:
      'I find what slows teams down, propose a fix, and build it with them into a system people use every day — from the IT help desk and manuals to meeting-room booking and department data platforms.',
    metrics: [
      { value: 90, suffix: '%↓', label: 'less spreadsheet work', note: 'Order & sales status moved into ERP' },
      { value: 50, suffix: '%↓', label: 'fewer approval delays', note: 'SSO mobile e-approval' },
      { value: 60, suffix: '%↑', label: 'faster fabric inspection', note: 'Tablet tool at overseas plants' },
      { value: 50, suffix: '+', label: 'ITSM tickets / month', note: 'Single help-desk channel' },
    ],
    cta: { about: 'About me', work: 'See my work', email: 'Email', github: 'GitHub', resume: 'Résumé PDF', blog: 'Blog' },
  },

  about: {
    label: 'About',
    title: 'I look for the friction first',
    paragraphs: [
      'I am a full-stack developer who finds what slows business teams down, proposes a system, defines it with them, and then carries it through development, deployment, operations and handover on my own.',
      'At SHINWON, an apparel manufacturing and export company, I single-handedly build and run the ITSM, FAQ, training-video and manual portal, as well as a department data platform. In the company-wide SAP migration, I contributed to the integrated portal Sphere (meeting rooms, notifications, calendar), AWS infrastructure, and data migration.',
      'I started on Java/Spring and now work across Python, React, Docker, and AWS. What I do best is bringing requests, documents, schedules and data scattered across email, spreadsheets and phone calls into one system.',
    ],
    facts: [
      { k: 'Now', v: 'SHINWON System Innovation · since 2023.02' },
      { k: 'Education', v: 'B.S. Computer Science, Kangwon National University' },
      { k: 'Certs', v: 'Engineer Information Processing · SQLD' },
      { k: 'Core', v: 'Java · Spring · PostgreSQL' },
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
            body: 'When employee data, org changes and permissions are unstable, every screen and approval built on top of them wobbles too. That is why the data platform starts with hourly HR data sync and automatic detection of personnel changes.',
          },
          {
            title: 'Integration style decides operational quality',
            body: 'Middleware such as EAI helps standardization but adds failure points and latency; direct DB-to-DB integration is fast but tightly coupled. Each interface should be chosen by latency needs, blast radius and ownership — and designed with a way to detect failure.',
          },
          {
            title: 'Clear R&R and vendor management',
            body: 'When it is unclear who decides and who verifies, even basic features break. Defining assignments and deliverable criteria early — and keeping enough in-house skill to verify outsourced work — matters more than I expected.',
          },
          {
            title: 'One door for every question',
            body: 'Right after go-live, questions scattered across email, chat and phone meant the same answers were repeated with no history. That is where I proposed the ITSM portal: one channel plus self-service manuals and FAQ.',
          },
        ],
      },
      {
        title: 'From building and running systems alone',
        items: [
          {
            title: 'Assume integrations will fail',
            body: 'Email and Teams will go down at some point. That is why notifications are sent asynchronously after commit and de-duplicated across servers. When an outside system stops, the business process must not.',
          },
          {
            title: 'Run books are part of the product',
            body: 'A system built by one person stops when that person is away. Every system I build ships with a user guide plus an operations and handover document covering deployment, rollback and server rebuilds.',
          },
          {
            title: 'What people must remember eventually gets missed',
            body: 'Revoking leavers’ permissions, checking deadlines and expiries, reminding people of meetings — anything that relies on memory slips. Replacing them with hourly and daily schedulers was the most reliable improvement.',
          },
          {
            title: 'Requirements live on the floor',
            body: 'The tablet fabric-inspection screen only took shape after I saw the paper checklists and the walking routes at the overseas plant. Problems seen where people work were more accurate than requirements gathered in a meeting room.',
          },
        ],
      },
      {
        title: 'From working with AI tools',
        items: [
          {
            title: 'AI brings speed; responsibility stays with me',
            body: 'AI coding tools let me build four platforms alone in four and a half months. Design decisions, permission and security reviews, and production checks stay with me — moving faster means more to verify.',
          },
          {
            title: 'AI adoption spreads when it is measured',
            body: 'Building the AI platform showed that sharing use cases is not enough. Tracking subscription cost against time saved — the return on investment — is what moves teams and makes the next adoption decision easier.',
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
        body: 'I do not wait for requests. I look at the spreadsheets, email flows and floor routines teams already use, find what slows them down, and propose a system — then define it together with finance, HR, compliance and overseas plants.',
        proof: ['Proposed the ITSM portal', 'On-site work at overseas plants'],
      },
      {
        title: 'Own it end to end',
        body: 'Planning, data modeling, backend and frontend, Docker · Jenkins · Nginx delivery, operations and handover docs — all by one person, with rollback and rebuild procedures so others can take over.',
        proof: ['ITSM & data platform, solo', 'Ops & handover docs'],
      },
      {
        title: 'Automate the repetitive',
        body: 'Syncs, reminders and clean-ups people used to remember now run on schedulers: HR data every hour, meeting reminders 15 minutes ahead, leavers’ permissions every day.',
        proof: ['90%↓ spreadsheet work', '50%↓ approval delay', '60%↑ inspection speed'],
      },
      {
        title: 'Connect scattered systems',
        body: 'SSO (JWT) and signed links open the right screen straight from a notification; SAP HR data, in-app alerts, email, Teams and S3 are wired together, with async and de-duplicated delivery that assumes outside systems will fail.',
        proof: ['3 request channels → 1', '4 platforms, one login'],
      },
      {
        title: 'Build fast, keep it running',
        body: 'Spring Boot, FastAPI, React (TS), PostgreSQL, Docker and AWS — chosen per problem. AI coding tools add speed; design, security and production checks stay my responsibility.',
        proof: ['4 platforms in 4.5 months', 'ITSM: 50+ requests / month'],
      },
      {
        title: 'Put AI to work',
        body: 'A Copilot agent grounded in manuals and FAQ, ChatGPT Enterprise management, tracking of AI subscriptions approved through internal requests, and ROI reporting — the groundwork for AI use across the company.',
        proof: ['Copilot internal Q&A', 'AI ROI tracking'],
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
        period: '2026.04– · launched 2026.05',
        org: 'SHINWON · SAP migration',
        role: 'Solo dev & ops',
        diagram: 'itsm',
        screens: ['itsm', 'manual', 'faq', 'video'],
        problem:
          'After the SAP go-live, IT questions were scattered across email, chat and phone with no history, and manuals and training material lived in many places — so the same questions kept coming back.',
        roleDetail:
          'Owned everything from requirements to design, development, deployment and operations, including the Docker · Jenkins · Nginx delivery pipeline.',
        features: [
          'Full request lifecycle — submit → accept → answer → follow-up — with multiple CCs and status statistics',
          'In-app, email and Teams notifications',
          'Manuals: per-area/system PDF revision history with automatic versioning; merged PDF with auto-generated bookmarks and internal links',
          'FAQ: rich-text editor, plus a public viewer with OCR used as a Copilot agent knowledge source',
          'Training videos: background re-encoding after upload, multilingual subtitles (.vtt), chapter markers',
          'Portal SSO (JWT) and signed link tokens for one-click login from notifications',
          'Answered requests compiled into PDFs daily (Copilot knowledge source); leavers’ permissions revoked automatically every day',
        ],
        techPoints: [
          'Notifications are sent asynchronously after the transaction commits, so email/Teams outages never affect business processing',
          'Fast Web View (linearized PDF) + HTTP Range streaming shows the first page of large manuals instantly; caches rebuild in the background',
          'PDFBox merges manuals and generates bookmarks and internal links automatically',
          'Server-side HTML sanitization protects the FAQ editor against XSS',
          'FFmpeg background encoding decouples upload response time from transcoding',
        ],
        results: ['3 request channels → 1', '50+ requests / month', 'Auto alerts in 5 situations', 'Self-service manuals & FAQ'],
        stack: ['Spring Boot', 'Java 17', 'JPA', 'MyBatis', 'PostgreSQL', 'Vanilla JS', 'Docker', 'Jenkins', 'Nginx', 'JWT SSO', 'PDFBox', 'FFmpeg'],
      },
      {
        id: 'platform',
        no: '002',
        title: 'Data Platform',
        summary: 'An internal platform that unifies department data and puts AI to work',
        period: '2026.07–',
        org: 'SHINWON · New build',
        role: 'Solo dev & ops',
        diagram: 'platform',
        screens: ['cns', 'people', 'orgchart', 'plan', 'ai'],
        problem:
          'Compliance, business-planning and HR data were managed in spreadsheets and email, with scattered versions and no change history. AI usage stayed at the individual level.',
        roleDetail:
          'Designing, building and running the shared foundation (login, permissions, common codes) and five department platforms alone — roughly 21k lines of Python and 67k lines of TypeScript.',
        features: [
          'Four department platforms (C&S / Business Planning / People / AI) plus system admin, on a shared login, permission and common-code base',
          'C&S: compliance and audit management per overseas factory — factory profiles, document vault with expiry alerts, environment and checklists, dashboards scoped by permission',
          'Business planning: profit plans, key strategies, expense plans and shared-cost allocation per sales group, run as a 9-step workflow (distribute → fill in and submit → review) with an organization × stage dashboard',
          'People: org, employees, org chart, personnel orders and company calendar from SAP HR data; hires, transfers and exits computed every hour',
          'AI: ChatGPT Enterprise API management, management of AI subscriptions approved through internal requests, ROI tracking, and use-case sharing (likes, comments, stats)',
          'Hourly automatic alerts for deadlines, document expiry and missing submissions; rule-based notification bell; Korean/English UI',
        ],
        techPoints: [
          'DB-trigger-based change tracking preserves history independent of application code',
          'Hourly SAP HR sync records hires, transfers and exits and removes leavers from SSO (advisory lock prevents double runs)',
          'Automatic sync of HR data from the production DB keeps master data consistent',
          'Zero-downtime migration of attachments to AWS S3 with signed URLs for access control',
          'Independent module per platform so new departments reuse the shared foundation',
        ],
        results: ['4 platforms in 4.5 months', '4 platforms, one login', 'Hourly HR data sync', 'Automatic change history'],
        stack: ['FastAPI', 'Python', 'React', 'TypeScript', 'PostgreSQL', 'AWS S3', 'Docker'],
      },
      {
        id: 'meeting',
        no: '003',
        title: 'Meeting Room Booking',
        summary: 'Booking, reminders and calendar integration inside the Sphere portal',
        period: '2026.08–11',
        org: 'SHINWON · SAP migration · Sphere',
        role: 'Sole developer',
        diagram: 'meeting',
        screens: ['meeting', 'sphere'],
        problem:
          'With the SAP migration came a new integrated portal, Sphere. Existing room bookings had to move over, and manufacturing-specific booking types such as factory and buyer meetings had to be supported.',
        roleDetail:
          'Built the meeting-room module inside Sphere on my own and migrated existing booking data.',
        features: [
          'Factory · zone · room hierarchy',
          'Regular / buyer / recurring (daily·weekly) / attendee bookings, mobile view',
          'In-app reminder and email 15 minutes before each meeting',
          'Groupware SSO, calendar dashboard integration',
          'Automatic public-holiday sync for 9 countries',
        ],
        techPoints: [
          'Duplicate-send prevention so reminders go out exactly once across multiple servers',
          'Recurring bookings expanded into individual events with conflict checks',
          'Migration of booking data from the previous system',
        ],
        results: ['Reminders 15 min before', 'Holidays synced for 9 countries', 'Zero duplicate sends', '4 booking types in one system'],
        stack: ['Spring MVC', 'JSP', 'PostgreSQL', 'SSO'],
      },
    ],
  },

  archive: {
    label: 'Archive',
    title: 'More projects',
    intro: 'Systems from my day job and the business I run on the side.',
    categories: {
      work: 'Professional',
      business: 'Business',
      outsource: 'Client samples',
      personal: 'Side projects',
      oss: 'Open source',
    },
    items: [
      { id: 'reverse-billing', category: 'work', status: 'done', title: 'Reverse-invoicing automation', summary: 'Designed and built the reverse-billing workflow', org: 'SHINWON · SAP migration', stack: ['Bill Mate API'], result: 'Manual work automated' },
      { id: 'copilot', category: 'work', status: 'done', title: 'Copilot agent for internal Q&A', summary: 'Manuals and FAQ PDFs indexed via SharePoint + OCR for natural-language Q&A', org: 'SHINWON · AI', stack: ['MS Copilot', 'SharePoint', 'Tesseract OCR'], result: 'Employee self-service answers' },
      { id: 'sso-approval', category: 'work', status: 'done', title: 'SSO mobile e-approval', summary: 'Approvals in Teams and on mobile, built with the RPA team', org: 'SHINWON · Legacy ERP', stack: ['SSO', 'MS Teams', 'WebSquare'], result: '50%↓ approval delay' },
      { id: 'order-status', category: 'work', status: 'done', title: 'Order & sales status', summary: 'Turned finance team spreadsheets into ERP inquiry menus', org: 'SHINWON · Legacy ERP', stack: ['WebSquare', 'Oracle'], result: '90% less spreadsheet work' },
      { id: 'smv', category: 'work', status: 'done', title: 'SMV & production efficiency dashboard', summary: 'SMV calculation and visualization by entity, line and product', org: 'SHINWON · Legacy ERP', stack: ['WebSquare', 'Oracle'], result: 'Email back-and-forth eliminated' },
      { id: 'fabric', category: 'work', status: 'done', title: 'Fabric inspection app', summary: 'Tablet tool for on-the-spot inspection input', org: 'SHINWON · Overseas MES', stack: ['Tablet UI'], result: '60%↑ speed' },
      { id: 'needle', category: 'work', status: 'done', title: 'Needle inventory & tracking', summary: 'QR ID-card based issue/return history', org: 'SHINWON · Overseas MES', stack: ['QR'], result: '100% digital' },
      { id: 'sso-portal', category: 'work', status: 'done', title: 'Teams auth · SSO access', summary: 'One login via Teams authentication and SSO for internal solutions', org: 'SHINWON · SAP migration', stack: ['SSO', 'JWT', 'MS Teams'] },
      { id: 'sap-support', category: 'work', status: 'done', title: 'SAP migration support', summary: 'AWS infrastructure, data migration (incl. S3), five SAP/Sphere user manuals', org: 'SHINWON · SAP migration', stack: ['AWS', 'S3', 'SAP integration'] },
      { id: 'plm', category: 'work', status: 'done', title: 'PLM system (contributor)', summary: 'Contributed to the product lifecycle system and set up a Docker-based local dev environment', org: 'SHINWON', stack: ['Spring Boot', 'Docker'] },
      { id: 'intro-page', category: 'work', status: 'done', title: 'Interactive company intro page', summary: 'Scroll-driven brand storytelling page', org: 'SHINWON', stack: ['anime.js', 'Three.js'] },
      { id: 'hy-ai', category: 'work', status: 'done', title: 'AI video inventory recognition', summary: 'Planned and built video-based inventory recognition; dataset built with Roboflow', org: 'hy internship', year: '2022', stack: ['YOLOv5', 'OpenCV', 'Roboflow'], result: '87% recognition' },
      { id: 'mirae', category: 'work', status: 'done', title: 'Customer classification model', summary: 'Large real-world data preprocessing; compared and tuned random forest, logistic and boosting models', org: 'Mirae Asset Life internship', year: '2022', stack: ['Python', 'scikit-learn'], result: 'F1-score 0.98' },

      { id: 'zupgo', category: 'business', status: 'wip', title: 'Zupgo', summary: 'A plogging game + community app: pick up litter, capture territory on the map. Photo proof, GPS tracks, grid-cell capture', org: 'Wayfinder · Business', stack: ['Expo', 'React Native', 'TypeScript', 'Supabase', 'MapLibre', 'TanStack Query'], result: 'Idea → MVP, solo' },
      { id: 'wayfinder', category: 'business', status: 'wip', title: 'Wayfinder studio site', summary: 'Company intro + project portfolio for a one-person IT studio; one MDX file generates a project page', org: 'Wayfinder · Business', stack: ['Astro', 'MDX', 'Tailwind CSS', 'Docker', 'Nginx'] },

      { id: 'sample-dashboard', category: 'outsource', status: 'planned', title: 'Admin dashboard', summary: 'Login, member list, search & filters, charts, Excel export', org: 'Client sample', stack: ['Spring Boot', 'React'] },
      { id: 'sample-excel', category: 'outsource', status: 'planned', title: 'Excel upload & validation', summary: 'Upload Excel → save to DB → show validation results', org: 'Client sample', stack: ['Apache POI', 'PostgreSQL'] },
      { id: 'sample-approval', category: 'outsource', status: 'planned', title: 'Approval workflow', summary: 'Request → review → approve/reject with status emails', org: 'Client sample', stack: ['Spring Boot'] },
      { id: 'sample-booking', category: 'outsource', status: 'planned', title: 'Booking & inventory mini system', summary: 'Booking status, stock in/out, history', org: 'Client sample', stack: [] },
      { id: 'sample-ai', category: 'outsource', status: 'planned', title: 'AI document summarizer', summary: 'Upload a file → summarize → download the result', org: 'Client sample', stack: ['FastAPI', 'LLM API'] },

      { id: 'roulette', category: 'personal', status: 'done', title: 'Physics roulette', summary: 'An interactive roulette whose result is decided by physics simulation', org: 'Personal', stack: ['JavaScript', 'Physics Engine'], links: [{ label: 'GitHub', href: 'https://github.com/kkami121' }] },
      { id: 'invitation', category: 'personal', status: 'done', title: 'Card invitation', summary: 'A swipeable web card invitation for mobile', org: 'Personal', stack: ['HTML/CSS', 'JavaScript'], links: [{ label: 'GitHub', href: 'https://github.com/kkami121' }] },
      { id: 'photobooth', category: 'personal', status: 'done', title: 'Web photo booth', summary: 'Take photos with the browser camera, add frames, save', org: 'Personal', stack: ['JavaScript', 'MediaDevices API', 'Canvas'], links: [{ label: 'GitHub', href: 'https://github.com/kkami121' }] },

      { id: 'code-analyzer', category: 'oss', status: 'done', title: 'Code Analyzer', summary: 'Static analysis library/CLI for Java and Python: hand-written lexer and recursive-descent parser, 14 quality rules, 15 security rules (CWE), clone detection', org: 'Open source · JitPack', stack: ['Java 8+', 'Zero dependency', 'Docker'], result: '4.7M lines of JDK 17, 0 crashes · ~280k lines/s', links: [{ label: 'GitHub', href: 'https://github.com/kkami121/Compiler_in_Java' }] },
    ],
  },

  lab: {
    label: 'Lab',
    title: 'Samples · side projects · open source',
    intro: 'Client-ready samples you can point at and say "something like this", plus things I built on my own.',
  },

  stack: {
    label: 'Stack',
    title: 'Tech stack',
    tiers: [
      { name: 'Strong', caption: 'What I use every day', items: ['Java', 'Spring Boot', 'Spring MVC', 'JavaScript', 'JSP', 'PostgreSQL', 'MyBatis', 'JPA', 'HTML/CSS'] },
      { name: 'Experienced', caption: 'Built and operated in projects', items: ['Python (FastAPI)', 'TypeScript', 'React', 'Linux', 'Docker / Compose', 'AWS (S3)', 'Git', 'Jenkins', 'Tomcat', 'Nginx', 'SSO / JWT', 'MS Teams', 'MS Copilot / SharePoint', 'WebSquare'] },
      { name: 'Also', caption: 'Tools I reach for when needed', items: ['PDFBox', 'FFmpeg', 'Tesseract OCR', 'Apache POI', 'Claude Agent SDK', 'ChatGPT Enterprise API', 'anime.js', 'Three.js', 'Figma', 'Oracle / MSSQL', 'SAP integration', 'YOLOv5', 'OpenCV'] },
    ],
  },

  timeline: {
    label: 'Career',
    title: 'Career timeline',
    items: [
      { period: '2023.02 — Present', title: 'SHINWON · System Innovation', body: 'Legacy ERP (WebSquare) development & operations, on-site MES development at overseas plants, SAP migration (Sphere, AWS, data migration), solo development & operation of ITSM and the data platform', kind: 'work' },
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
    body: 'Open to hiring, collaboration and freelance inquiries. Email is the best way to reach me.',
    next: 'Next ::: Your Project',
    footer: 'Designed and built by me. Vite · React · Tailwind CSS · anime.js',
  },
  board: {
    entry: 'Board mode',
    back: 'Back to site',
    title: 'CASE FILE · The scattered-work investigation board',
    hint: 'Drag to look around. Click a paper to take a closer look.',
    loading: 'Opening the case file',
    lightsOn: 'Lights on',
    lightsOff: 'Flashlight',
    list: 'Evidence list',
    reset: 'Full view',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    openDetail: 'View details',
    caseLabel: 'CASE FILE',
    subject: 'Subject',
    photoHint: 'PHOTO',
    notes: {
      metrics: 'Measured impact',
      strengths: 'Core strengths',
      archive: 'Other cases',
      lessons: 'Field notes · lessons',
      stack: 'Tools used',
      contact: 'Contact',
      timeline: 'Career timeline',
    },
  },
};

export default en;
