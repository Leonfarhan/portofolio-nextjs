// Verified from Farhan Alwahid's CV and existing portfolio records.
// Every visible string lives here so copy stays consistent across pages.

export type ProjectCategory = 'products' | 'systems-ai' | 'web';

export const projectCategories: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'products', label: 'PRODUCTS' },
  { id: 'systems-ai', label: 'SYSTEMS & AI' },
  { id: 'web', label: 'WEB' },
];

export type GalleryItem =
  | {
      kind: 'image';
      src: string;
      width: number;
      height: number;
      alt: string;
      caption?: string;
    }
  | {
      kind: 'code';
      title: string;
      code: string;
      alt: string;
      caption?: string;
    };

export type GalleryRow =
  | { layout: 'full'; item: GalleryItem }
  | { layout: 'pair'; items: [GalleryItem, GalleryItem] };

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  number: string; // '01' .. '07'
  code: string; // 2-letter code
  slug: string;
  title: string;
  tagline: string;
  category: ProjectCategory;
  withCredit: string;
  year: string;
  summary: string;
  context: string;
  outcome: string;
  highlights: string[];
  stack: string[];
  liveLink?: ProjectLink;
  links: ProjectLink[];
  preview: GalleryItem;
  gallery: GalleryRow[];
  ogImage: string;
};

export type ExperienceItem = {
  number: string;
  company: string;
  shortName: string;
  title: string;
  period: string;
  current?: boolean;
  description: string;
  tech: string[];
};

export type StackGroup = {
  number: string;
  label: string;
  summary: string;
  items: string[];
};

export const site = {
  name: 'FARHAN ALWAHID',
  firstName: 'FARHAN',
  lastName: 'ALWAHID',
  displayName: 'Farhan Alwahid',
  monogram: 'FA',
  role: 'Software Engineer',
  url: 'https://farhanalwahid-portofolio.vercel.app',
  email: 'farhanalwahid10@gmail.com',
  emailDisplay: 'FARHANALWAHID10@GMAIL.COM',
  location: 'Jakarta, Indonesia',
  timezone: 'UTC+7',
  year: '2026',
  description:
    'Farhan Alwahid, software engineer at Ternak Klip in Jakarta, Indonesia. He builds web products end to end with React, Next.js, Go, and PostgreSQL.',
  socials: [
    { label: 'GITHUB', href: 'https://github.com/Leonfarhan' },
    { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/farhan-alwahid/' },
  ],
  currentCompany: {
    label: 'TERNAK KLIP',
    href: 'https://ternakklip.com',
  },
} as const;

export const heroData = {
  tagTitle: 'SOFTWARE ENGINEER',
  tagStack: 'REACT · NEXT.JS · GO · POSTGRES',
  manifesto:
    'BUILDS WEB PRODUCTS END TO END — FROM REACT INTERFACES AND GO SERVERS TO CLOUD DEPLOYS.',
  ledgerEyebrow: '[ 01 / PRODUCTION TRACK RECORD ]',
  ledgerHeading:
    'SHIPPING TRANSACTIONAL PLATFORMS & PRODUCTION SOFTWARE SYSTEMS.',
  heroMetrics: [
    { value: '8.4K+', label: 'ACTIVE USERS' },
    { value: '960K+', label: 'EXAM INTERACTIONS' },
    { value: '21.4K+', label: 'ASSESSMENTS RUN' },
    { value: '3.5K+', label: 'PAID ENROLLMENTS' },
  ],
} as const;

export const aboutData = {
  title: 'PROFILE — FARHAN ALWAHID',
  eyebrow: 'PROFILE / CURRICULUM VITAE',
  headline: 'SOFTWARE ENGINEER BASED IN JAKARTA, BUILDING WEB PRODUCTS END TO END.',
  aboutLabel: 'OVERVIEW',
  experienceLabel: 'EXPERIENCE',
  stackLabel: 'STACK',
  contactLabel: 'CONTACT',
  paragraphs: [
    'HE ENGINEERS TRANSACTIONAL CREATOR-CAMPAIGN AND PAYOUT WORKFLOWS AT TERNAK KLIP (PT MEDIA KLIP NUSANTARA) USING NEXT.JS, GO, AND POSTGRESQL, ALONGSIDE DOUBLE-ENTRY FINANCIAL ACCOUNTING IN NESTJS AND XENDIT VIRTUAL ACCOUNT PAYOUTS.',
    'PREVIOUSLY AT PT OPTIMAL UNTUK NEGERI, HE BUILT CBT OPTIMAL END TO END — A TIMED UKOM EXAM PLATFORM IN REACT, GO (FIBER), POSTGRESQL, MAYAR.ID, AND GROQ AI REPORTS SUPPORTING 8.4K+ USERS AND 960K+ QUESTION INTERACTIONS.',
    'HE HOLDS A BACHELOR OF COMPUTER SCIENCE FROM PERTAMINA UNIVERSITY (2020–2024) AND PREVIOUSLY INTERNED AT PT FORMULATRIX INDONESIA AND PT PUPUK INDONESIA (PERSERO).',
  ],
  experience: [
    {
      number: '01',
      company: 'TERNAK KLIP (PT MEDIA KLIP NUSANTARA)',
      shortName: 'TERNAK KLIP',
      title: 'SOFTWARE ENGINEER',
      period: 'JUL 2026 – PRESENT',
      current: true,
      description:
        'BUILDING CREATOR-CAMPAIGN WORKFLOWS, TRANSACTIONAL REWARD SETTLEMENTS, XENDIT VIRTUAL ACCOUNT PAYOUTS WITH IDEMPOTENCY GUARDS, AND DOUBLE-ENTRY ACCOUNTING.',
      tech: ['NEXT.JS', 'GO (GIN)', 'NESTJS', 'POSTGRESQL', 'XENDIT', 'DRIZZLE ORM'],
    },
    {
      number: '02',
      company: 'PT OPTIMAL UNTUK NEGERI',
      shortName: 'PT OPTIMAL UNTUK NEGERI',
      title: 'SOFTWARE ENGINEER',
      period: 'AUG 2025 – JUL 2026',
      description:
        'BUILT PRODUCTION FEATURES FOR CBTOPTIMAL.COM ACROSS 8.4K+ USERS: TIMED EXAMS IN REACT, GO (FIBER) APIS, MAYAR.ID PAYMENTS, GROQ ANALYTICS, AND DIGITALOCEAN INFRASTRUCTURE.',
      tech: ['REACT', 'GO (FIBER)', 'POSTGRESQL', 'DIGITALOCEAN', 'NGINX', 'MAYAR.ID', 'GROQ'],
    },
    {
      number: '03',
      company: 'PT FORMULATRIX INDONESIA',
      shortName: 'PT FORMULATRIX',
      title: 'SOFTWARE ENGINEER INTERN',
      period: 'JAN 2025 – MAR 2025',
      description:
        'RESOLVED REACT.JS BUGS AND REDUX STATE ISSUES, REFACTORED FRONTEND COMPONENTS TO TEAM STANDARDS, AND CONTRIBUTED TO CODE REVIEWS AND AGILE SESSIONS.',
      tech: ['REACT', 'REDUX', 'SCSS', 'MUI'],
    },
    {
      number: '04',
      company: 'PT PUPUK INDONESIA (PERSERO)',
      shortName: 'PT PUPUK INDONESIA',
      title: 'SOFTWARE ENGINEER INTERN',
      period: 'AUG 2023 – OCT 2023',
      description:
        'BUILT INTERNAL REST APIS WITH FASTAPI, PYTHON, AND MONGODB; CONFIGURED NGINX ON LINUX VPS AND DEVELOPED RESPONSIVE REACT AND TAILWIND CSS INTERFACES.',
      tech: ['FASTAPI', 'PYTHON', 'MONGODB', 'NGINX', 'REACT', 'TAILWIND CSS'],
    },
    {
      number: '05',
      company: 'COMPUTER SCIENCE STUDENT ASSOCIATION (HMIK)',
      shortName: 'HMIK PERTAMINA UNIV.',
      title: 'HEAD OF PROJECT MANAGEMENT',
      period: 'JAN 2023 – NOV 2023',
      description:
        'LED DELIVERY OF THE STUDENT ASSOCIATION WEBSITE IN NEXT.JS AND TAILWIND CSS WITH REAL-TIME API INTEGRATION AND STAKEHOLDER COORDINATION.',
      tech: ['NEXT.JS', 'TAILWIND CSS'],
    },
  ] satisfies ExperienceItem[],
  stack: [
    {
      number: '01',
      label: 'SCREEN',
      summary: 'INTERFACE ARCHITECTURE, STATE, & RESPONSIVE SYSTEMS.',
      items: ['REACT', 'NEXT.JS', 'TYPESCRIPT', 'JAVASCRIPT', 'TAILWIND CSS', 'REDUX', 'SCSS', 'MUI'],
    },
    {
      number: '02',
      label: 'SERVER',
      summary: 'HIGH-THROUGHPUT APIS, AUTH, & PAYMENT WORKFLOWS.',
      items: ['GO (FIBER, CHI, GIN)', 'NESTJS', 'FASTAPI', 'TRPC'],
    },
    {
      number: '03',
      label: 'DATA',
      summary: 'RELATIONAL LEDGERS, MIGRATIONS, & DOCUMENT STORES.',
      items: ['POSTGRESQL', 'MYSQL', 'MONGODB', 'SUPABASE', 'PRISMA'],
    },
    {
      number: '04',
      label: 'SHIP',
      summary: 'CONTAINERS, REVERSE PROXIES, & PRODUCTION DEPLOYS.',
      items: ['DOCKER', 'NGINX', 'DIGITALOCEAN', 'AWS', 'VERCEL', 'GIT & GITHUB'],
    },
  ] satisfies StackGroup[],
} as const;

export const projects: Project[] = [
  {
    number: '01',
    code: 'CO',
    slug: 'cbt-optimal',
    title: 'CBT OPTIMAL',
    tagline: 'TIMED UKOM EXAM PLATFORM SERVING 8.4K+ NURSING & MIDWIFERY CANDIDATES.',
    category: 'products',
    withCredit: 'PT OPTIMAL UNTUK NEGERI',
    year: '2026',
    summary:
      'AN EXAM PRACTICE PLATFORM FOR INDONESIAN NURSES AND MIDWIVES PREPARING FOR UKOM, THE NATIONAL COMPETENCY EXAM.',
    context:
      'UKOM IS COMPUTER-BASED AND TIMED. BUILT END TO END TO MIRROR THE REAL TEST FLOW, AUTOMATE GRADING, AND TURN RESULTS INTO AI-ASSISTED STUDY REPORTS.',
    outcome:
      'SUPPORTED 8.4K+ USERS, 960K+ QUESTION INTERACTIONS, 21.4K+ ASSESSMENTS, AND 3.5K+ PAID ENROLLMENTS.',
    highlights: [
      'TIMED EXAM SCREEN IN REACT WITH COUNTDOWN AND SCORING',
      'GO (FIBER) API FOR QUESTIONS, ATTEMPTS, AND GRADING',
      'AI EVALUATION REPORTS POWERED BY GROQ ANALYTICS',
      'PAYMENTS AND SUBSCRIPTIONS THROUGH MAYAR.ID',
      'DOCKERIZED ON DIGITALOCEAN WITH MANAGED POSTGRESQL',
    ],
    stack: ['REACT', 'GO (FIBER)', 'POSTGRESQL', 'DOCKER', 'NGINX', 'DIGITALOCEAN', 'MAYAR.ID', 'GROQ'],
    liveLink: { label: 'CBTOPTIMAL.COM', href: 'https://cbtoptimal.com' },
    links: [{ label: 'VISIT SITE', href: 'https://cbtoptimal.com' }],
    preview: {
      kind: 'image',
      src: '/work/cbt-optimal/cover.jpg',
      width: 1600,
      height: 1000,
      alt: 'CBT Optimal landing page hero with headline and team portraits',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'image',
          src: '/work/cbt-optimal/cover.jpg',
          width: 1600,
          height: 1000,
          alt: 'CBT Optimal landing page hero with headline, team portraits, and start button',
          caption: 'LIVE LANDING PAGE',
        },
      },
      {
        layout: 'pair',
        items: [
          {
            kind: 'image',
            src: '/work/cbt-optimal/frame-1.jpg',
            width: 1600,
            height: 1000,
            alt: 'CBT Optimal features section showing five cards including AI evaluation',
            caption: 'FEATURES & AI REPORTS',
          },
          {
            kind: 'image',
            src: '/work/cbt-optimal/frame-2.jpg',
            width: 1600,
            height: 1000,
            alt: 'CBT Optimal four-step learning flow and metrics band',
            caption: 'LEARNING FLOW',
          },
        ],
      },
    ],
    ogImage: '/og/cbt-optimal.png',
  },
  {
    number: '02',
    code: 'SM',
    slug: 'shopmate',
    title: 'SHOPMATE',
    tagline: 'DECOUPLED E-COMMERCE PLATFORM ON NEXT.JS, NESTJS, AWS AURORA, & STRIPE.',
    category: 'products',
    withCredit: 'PERSONAL PROJECT',
    year: '2025',
    summary:
      'A FULL E-COMMERCE BUILD: NEXT.JS STOREFRONT, NESTJS API, POSTGRESQL ON AWS AURORA, AND STRIPE CHECKOUT.',
    context:
      'SPLIT INTO TWO SEPARATE REPOSITORIES SO THE STOREFRONT AND API DEPLOY, SCALE, AND CONFIRM PAYMENTS INDEPENDENTLY.',
    outcome:
      'LIVE STOREFRONT DEPLOYED ON VERCEL WITH DOCKERIZED API ON AWS ELASTIC BEANSTALK.',
    highlights: [
      'NEXT.JS AND TAILWIND CSS STOREFRONT',
      'NESTJS API IN TYPESCRIPT',
      'POSTGRESQL ON AWS AURORA',
      'STRIPE PAYMENT CONFIRMATION FLOW',
      'DOCKER IMAGES ON AWS ELASTIC BEANSTALK',
    ],
    stack: [
      'NEXT.JS',
      'TYPESCRIPT',
      'TAILWIND CSS',
      'NESTJS',
      'POSTGRESQL (AWS AURORA)',
      'STRIPE',
      'DOCKER',
      'AWS ELASTIC BEANSTALK',
    ],
    liveLink: { label: 'SHOPMATE-UI.VERCEL.APP', href: 'https://shopmate-ui.vercel.app' },
    links: [
      { label: 'VISIT SITE', href: 'https://shopmate-ui.vercel.app' },
      { label: 'FRONT END SOURCE', href: 'https://github.com/Leonfarhan/shopmate-ui' },
      { label: 'API SOURCE', href: 'https://github.com/Leonfarhan/shopmate-server' },
    ],
    preview: {
      kind: 'image',
      src: '/work/shopmate/cover.jpg',
      width: 1600,
      height: 1000,
      alt: 'Dark login screen of the Shopmate storefront branded Shoppy',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'image',
          src: '/work/shopmate/cover.jpg',
          width: 1600,
          height: 1000,
          alt: 'Dark login screen of the Shoppy storefront with email and password fields',
          caption: 'LIVE STOREFRONT SIGN-IN',
        },
      },
      {
        layout: 'full',
        item: {
          kind: 'code',
          title: 'TWO REPOSITORIES',
          code: [
            'shopmate-ui',
            '  Next.js, TypeScript, Tailwind CSS',
            '  storefront, cart, Stripe checkout',
            '  deployed on Vercel',
            '',
            'shopmate-server',
            '  NestJS, TypeScript',
            '  PostgreSQL on AWS Aurora',
            '  Docker on AWS Elastic Beanstalk',
          ].join('\n'),
          alt: 'Architecture overview of the two Shopmate repositories',
          caption: 'REPOSITORY SPLIT',
        },
      },
    ],
    ogImage: '/og/shopmate.png',
  },
  {
    number: '03',
    code: 'GC',
    slug: 'go-clean-architecture',
    title: 'GO CLEAN ARCHITECTURE',
    tagline: 'FOUR-LAYER GO AUTH SERVICE WITH RATE LIMITING, JWT, & DB READINESS.',
    category: 'systems-ai',
    withCredit: 'PERSONAL PROJECT',
    year: '2026',
    summary:
      'AN AUTHENTICATION API IN GO BUILT TO CLEAN ARCHITECTURE: THE CORE DOMAIN DEPENDS ON NOTHING OUTSIDE IT.',
    context:
      'FOUR LAYERS, ONE DIRECTION OF DEPENDENCY. SWAPPING GIN OR POSTGRESQL ONLY TOUCHES A SINGLE ADAPTER FOLDER.',
    outcome:
      'PUBLIC ON GITHUB WITH SQL MIGRATIONS, MAKEFILE WORKFLOWS, TESTS, AND DOCUMENTED ENDPOINTS.',
    highlights: [
      'RATE LIMITING AT 10 REQ/S WITH BURSTS OF 20',
      '/HEALTH AND /READY CHECKING DATABASE STATUS',
      'TRANSACTION HELPER IN POSTGRES ADAPTER',
      'GRACEFUL SERVER AND DATABASE SHUTDOWN',
      'UNIT AND HANDLER TESTS INCLUDED',
    ],
    stack: ['GO', 'GIN', 'POSTGRESQL', 'SQLX', 'JWT', 'BCRYPT'],
    liveLink: {
      label: 'GITHUB.COM',
      href: 'https://github.com/Leonfarhan/golang-clean-architecture',
    },
    links: [
      { label: 'SOURCE CODE', href: 'https://github.com/Leonfarhan/golang-clean-architecture' },
    ],
    preview: {
      kind: 'code',
      title: 'PROJECT STRUCTURE',
      code: [
        'cmd/api/main.go',
        'internal/',
        '  domain/        user.go  errors.go',
        '  usecase/       auth.go  user.go',
        '  adapter/',
        '    handler/     auth.go  ratelimit.go',
        '    postgres/    user_repository.go',
        '    security/    password.go  token.go',
        '  infrastructure/',
        '    config/      config.go',
        'migrations/      000001_users.up.sql',
      ].join('\n'),
      alt: 'Go Clean Architecture folder tree showing domain, usecase, adapter, and infrastructure layers',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'code',
          title: 'PROJECT STRUCTURE',
          code: [
            'cmd/api/main.go',
            'internal/',
            '  domain/      user.go  errors.go',
            '  usecase/     auth.go  user.go',
            '               auth_test.go',
            '  adapter/',
            '    handler/   auth.go  user.go',
            '               health.go',
            '               middleware.go',
            '               ratelimit.go',
            '    postgres/  connection.go',
            '               user_repository.go',
            '               transaction.go',
            '    security/  password.go  token.go',
            '  infrastructure/',
            '    config/    config.go',
            '    logger/    logger.go',
            'migrations/',
            '  000001_create_users_table.up.sql',
            'Makefile  go.mod',
          ].join('\n'),
          alt: 'Full directory tree of the Go Clean Architecture service',
          caption: 'FOUR LAYERS INSIDE INTERNAL/',
        },
      },
      {
        layout: 'pair',
        items: [
          {
            kind: 'code',
            title: 'ENDPOINTS',
            code: [
              'GET   /health    basic health',
              'GET   /ready     db readiness',
              'POST  /register  create user',
              'POST  /login     issue JWT',
              'GET   /profile   bearer auth',
            ].join('\n'),
            alt: 'Five HTTP API endpoints of the Go service',
            caption: 'HTTP ROUTES',
          },
          {
            kind: 'code',
            title: 'READINESS RESPONSE',
            code: [
              '{',
              '  "status": "healthy",',
              '  "service": "golang-clean-arch",',
              '  "database": {',
              '    "status": "healthy"',
              '  }',
              '}',
            ].join('\n'),
            alt: 'Sample JSON response from the /ready endpoint',
            caption: '/READY PAYLOAD',
          },
        ],
      },
    ],
    ogImage: '/og/go-clean-architecture.png',
  },
  {
    number: '04',
    code: 'AB',
    slug: 'ai-website-builder',
    title: 'AI WEBSITE BUILDER',
    tagline: 'PROMPT-TO-PREVIEW AGENT PIPELINE POWERED BY INNGEST, E2B, & GEMINI.',
    category: 'systems-ai',
    withCredit: 'PERSONAL PROJECT',
    year: '2025',
    summary:
      'A PROMPT-TO-CODE PROTOTYPE: DESCRIBE A SNIPPET, AN AI AGENT WRITES IT, AND A SANDBOXED NEXT.JS APP SERVES IT.',
    context:
      'EVERY REQUEST DISPATCHES A BACKGROUND JOB THAT BOOTS AN E2B SANDBOX FROM A CUSTOM NEXT.JS TEMPLATE, RUNS GEMINI 2.5 FLASH, AND RETURNS A LIVE PREVIEW URL.',
    outcome:
      'WORKING AGENT LOOP AND SANDBOX EXECUTION PIPELINE, PUBLIC ON GITHUB.',
    highlights: [
      'BACKGROUND JOBS ORCHESTRATED WITH INNGEST',
      'CUSTOM E2B SANDBOX DOCKERFILE AND COMPILE SCRIPT',
      'TYPE-SAFE TRPC BETWEEN CLIENT AND SERVER',
      'PRISMA SCHEMA PREPARED FOR POSTGRESQL',
    ],
    stack: ['NEXT.JS', 'TYPESCRIPT', 'TRPC', 'INNGEST', 'GEMINI 2.5 FLASH', 'E2B SANDBOXES', 'PRISMA'],
    liveLink: {
      label: 'GITHUB.COM',
      href: 'https://github.com/Leonfarhan/ai-website-builder',
    },
    links: [{ label: 'SOURCE CODE', href: 'https://github.com/Leonfarhan/ai-website-builder' }],
    preview: {
      kind: 'code',
      title: 'THE PIPELINE',
      code: [
        'prompt   "Write a snippet"',
        'inngest  step.run("get-sandbox-id")',
        'e2b      Sandbox.create("ai-builder")',
        'agent    gemini-2.5-flash',
        'preview  https://<sandbox-host>:3000',
      ].join('\n'),
      alt: 'Five-step prompt-to-preview pipeline using Inngest, E2B, and Gemini 2.5 Flash',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'code',
          title: 'THE PIPELINE',
          code: [
            'prompt     "Write a snippet"',
            'inngest    step.run("get-sandbox-id")',
            'e2b        Sandbox.create("ai-builder")',
            'agent      gemini-2.5-flash',
            'preview    https://<sandbox-host>:3000',
          ].join('\n'),
          alt: 'Five-step pipeline from prompt to live sandbox preview',
          caption: 'PROMPT TO SANDBOX',
        },
      },
      {
        layout: 'pair',
        items: [
          {
            kind: 'code',
            title: 'AGENT',
            code: [
              'const codeAgent = createAgent({',
              '  name: "code-agent",',
              '  system: "Expert Next.js dev",',
              '  model: gemini({',
              '    model: "gemini-2.5-flash"',
              '  }),',
              '});',
            ].join('\n'),
            alt: 'Gemini 2.5 Flash code agent definition',
            caption: 'GEMINI AGENT',
          },
          {
            kind: 'code',
            title: 'SANDBOX TEMPLATE',
            code: [
              'sandbox-templates/nextjs/',
              '  e2b.Dockerfile',
              '  e2b.toml',
              '  compile_page.sh',
            ].join('\n'),
            alt: 'Files inside the custom E2B Next.js sandbox template',
            caption: 'E2B IMAGE',
          },
        ],
      },
    ],
    ogImage: '/og/ai-website-builder.png',
  },
  {
    number: '05',
    code: 'CV',
    slug: 'opencv-image-editor',
    title: 'OPENCV IMAGE EDITOR',
    tagline: 'CLIENT-SIDE WASM IMAGE EDITING WITH ZERO SERVER UPLOADS.',
    category: 'web',
    withCredit: 'PERSONAL PROJECT',
    year: '2024',
    summary:
      'A BROWSER-ONLY IMAGE EDITOR: UPLOAD, GRAYSCALE, CROP, AND DOWNLOAD PROCESSED LOCALLY WITH OPENCV.JS.',
    context:
      'FOR QUICK IMAGE EDITS THERE IS NO NEED TO UPLOAD TO A SERVER. OPENCV.JS RUNS DIRECTLY ON THE VISITOR’S MACHINE.',
    outcome:
      'LIVE AT NEXTJS-OPENCV-IMAGE-EDITOR.VERCEL.APP WITH SOURCE ON GITHUB.',
    highlights: [
      'CLIENT-SIDE GRAYSCALE VIA OPENCV.JS',
      'LOCAL IMAGE CROP WORKFLOW',
      'LOADING FEEDBACK DURING WASM PROCESSING',
      'DIRECT DOWNLOAD OF EDITED OUTPUT',
      'RESPONSIVE TAILWIND CSS LAYOUT',
    ],
    stack: ['NEXT.JS', 'TYPESCRIPT', 'TAILWIND CSS', 'OPENCV.JS'],
    liveLink: {
      label: 'OPENCV-EDITOR.VERCEL.APP',
      href: 'https://nextjs-opencv-image-editor.vercel.app',
    },
    links: [
      { label: 'VISIT SITE', href: 'https://nextjs-opencv-image-editor.vercel.app' },
      { label: 'SOURCE CODE', href: 'https://github.com/Leonfarhan/nextjs-opencv-image-editor' },
    ],
    preview: {
      kind: 'image',
      src: '/work/opencv-image-editor/cover.jpg',
      width: 1600,
      height: 1000,
      alt: 'OpenCV Image Editor showing a grayscale preview and download button',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'image',
          src: '/work/opencv-image-editor/cover.jpg',
          width: 1600,
          height: 1000,
          alt: 'OpenCV Image Editor after applying grayscale',
          caption: 'GRAYSCALE RESULT',
        },
      },
      {
        layout: 'pair',
        items: [
          {
            kind: 'image',
            src: '/work/opencv-image-editor/frame-1.jpg',
            width: 1600,
            height: 1000,
            alt: 'OpenCV Image Editor initial empty upload state',
            caption: 'UPLOAD STATE',
          },
          {
            kind: 'image',
            src: '/work/opencv-image-editor/frame-2.jpg',
            width: 780,
            height: 1688,
            alt: 'OpenCV Image Editor mobile layout after grayscale',
            caption: 'MOBILE VIEW',
          },
        ],
      },
    ],
    ogImage: '/og/opencv-image-editor.png',
  },
  {
    number: '06',
    code: 'LS',
    slug: 'learning-skill',
    title: 'LEARNING SKILL',
    tagline: 'COMMUNITY SKILL-EXCHANGE WEB APP SHIPPED ACROSS 8 AGILE SPRINTS.',
    category: 'products',
    withCredit: 'AGILE TEAM PROJECT',
    year: '2024',
    summary:
      'A COMMUNITY PLATFORM FOR TRADING SKILLS AND KNOWLEDGE FOR FREE, DELIVERED IN SHORT AGILE SPRINTS.',
    context:
      'LED THE TEAM ACROSS 8 SHORT SPRINTS WITH DAILY STAND-UPS AND CONTINUOUS TESTING SO PRIORITIES ADAPTED TO USER FEEDBACK.',
    outcome:
      'DELIVERED WORKING COMMUNITY SIGN-IN AND SKILL-EXCHANGE FLOWS THROUGH ITERATIVE SPRINTS.',
    highlights: [
      'TEAM LEADERSHIP ACROSS 8 AGILE SPRINTS',
      'DAILY STAND-UPS AND SPRINT TESTING',
      'ITERATIVE USER-FEEDBACK PRIORITIZATION',
    ],
    stack: ['NEXT.JS', 'REACT', 'TYPESCRIPT', 'AGILE SCRUM'],
    links: [],
    preview: {
      kind: 'image',
      src: '/work/learning-skill/cover.jpg',
      width: 1600,
      height: 882,
      alt: 'Learning Skill sign-in screen with the book logo',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'image',
          src: '/work/learning-skill/cover.jpg',
          width: 1600,
          height: 882,
          alt: 'Learning Skill sign-in screen with the book logo',
          caption: 'SIGN-IN INTERFACE',
        },
      },
    ],
    ogImage: '/work/learning-skill/cover.jpg',
  },
  {
    number: '07',
    code: 'GP',
    slug: 'graduation-prediction',
    title: 'GRADUATION PREDICTION',
    tagline: 'PERTAMINA UNIVERSITY THESIS SYSTEM CLASSIFYING GRADUATION OUTCOMES.',
    category: 'web',
    withCredit: 'PERTAMINA UNIVERSITY',
    year: '2024',
    summary:
      'BACHELOR THESIS WEB SYSTEM PREDICTING WHETHER A COMPUTER SCIENCE STUDENT WILL GRADUATE ON TIME USING NAIVE BAYES.',
    context:
      'EXECUTED WITH WATERFALL METHODOLOGY: QUESTIONNAIRES AND INTERVIEWS FOR REQUIREMENTS, THEN DESIGN, BUILD, AND TESTING IN ORDER.',
    outcome:
      'COMPLETED ON SCHEDULE AS BACHELOR OF COMPUTER SCIENCE THESIS AT PERTAMINA UNIVERSITY.',
    highlights: [
      'NAIVE BAYES CLASSIFICATION ON ACADEMIC RECORDS',
      'STRUCTURED REQUIREMENTS FROM QUESTIONNAIRES & INTERVIEWS',
      'END-TO-END WATERFALL DELIVERY: REQUIREMENTS TO TEST',
    ],
    stack: ['PYTHON', 'NAIVE BAYES', 'WEB APP', 'WATERFALL'],
    links: [],
    preview: {
      kind: 'image',
      src: '/work/graduation-prediction/cover.jpg',
      width: 1600,
      height: 882,
      alt: 'Welcome screen of the graduation prediction system in Indonesian',
    },
    gallery: [
      {
        layout: 'full',
        item: {
          kind: 'image',
          src: '/work/graduation-prediction/cover.jpg',
          width: 1600,
          height: 882,
          alt: 'Welcome screen of the graduation prediction thesis web system',
          caption: 'THESIS WELCOME SCREEN',
        },
      },
    ],
    ogImage: '/work/graduation-prediction/cover.jpg',
  },
];
