export type ProjectCategory = 'all' | 'web' | 'mobile';

export interface ArchitectureLayer {
  step: string;
  layer: string;
  summary: string;
  technologies: string[];
}

export interface ModuleGroup {
  groupTitle: string;
  description: string;
  modules: string[];
}

export interface EngineeringChallenge {
  challenge: string;
  solution: string;
  impact: string;
}

export interface SetupStep {
  label: string;
  command: string;
}

export interface DeploymentGuide {
  summary: string;
  prerequisites: string[];
  steps: SetupStep[];
  verificationNote: string;
}

export interface ProjectRecord {
  id: string;
  repoName: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  roleAndScope: string;
  year: string;
  tagline: string;
  summary: string;
  overview: string;
  problem: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  artworkSrc: string;
  artworkAlt: string;
  repoUrl: string;
  liveUrl?: string;
  secondaryLiveUrl?: string;
  releaseUrl?: string;
  hasReleases?: boolean;
  stars: number;
  forks: number;
  primaryLanguage: string;
  latestRelease?: string;
  updatedAt: string;
  scopeBadgeMetric: {
    value: string;
    label: string;
  };
  architectureLayers: ArchitectureLayer[];
  moduleGroups: ModuleGroup[];
  engineeringChallenges: EngineeringChallenge[];
  deploymentGuide: DeploymentGuide;
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  focusAreas: string[];
}

export interface TechGroup {
  category: string;
  items: string[];
}

export const PROFILE = {
  name: 'MD Tufaful Ambia',
  shortBrand: 'MD Tufaful Ambia',
  role: 'Full-Stack Web & Mobile Software Engineer',
  location: 'Bangladesh',
  availability: 'Open to international remote roles & contract engineering',
  githubUsername: 'tufaful',
  githubUrl: 'https://github.com/tufaful',
  siteUrl: 'https://tufaful.github.io',
  email: 'tufaful.inbox@gmail.com',
  heroKicker: 'Full-Stack Web & Mobile Engineer · Bangladesh',
  heroHeadline: 'Engineering offline-first web platforms and native mobile systems.',
  heroLead:
    'I build reliable, production-grade software for real-world business operations—from 33-module browser POS suites and corporate payroll engines to on-device biometric Android terminals.',
  heroImageSrc: './src/assets/images/hero_studio_workspace_1797263821326.jpg',
  heroImageAlt: 'Minimalist daylight engineering workspace with silver laptop, slate architectural notebook, and cobalt bookmark',
} as const;

export const BASELINE_PROJECTS: ProjectRecord[] = [
  {
    id: 'shop-management-pro',
    repoName: 'Shop-Management-Pro',
    title: 'Shop Management Pro',
    category: 'web',
    categoryLabel: 'Web & Offline ERP',
    roleAndScope: 'Sole Architect · Offline-First Retail POS & ERP Suite',
    year: '2026',
    tagline: 'Offline-first retail POS, inventory control, and invoicing suite with 33+ modules.',
    summary:
      'A full-featured browser retail ERP engineered to operate seamlessly without uninterrupted internet, combining camera/USB barcode billing, split payments, thermal printing, and cloud synchronization.',
    overview:
      'Shop Management Pro replaces brittle desktop billing utilities and internet-dependent SaaS dashboards with a fast, browser-native retail operating system. Designed for high-throughput shop counters, it processes barcode scans, calculates split settlements across Cash, Bank, and Mobile Financial Services (MFS), prints formatted 58mm/80mm thermal receipts, and persists every ledger entry locally inside IndexedDB with optional Firebase synchronization.',
    problem:
      'Small and mid-sized retail shops frequently face intermittent connectivity while needing fast checkout queues, split payment reconciliation, accurate due ledgers, and localized bilingual receipts.',
    architecture:
      'Designed around a local-first IndexedDB storage engine for instant read/write checkout speed, paired with Firebase cloud sync for multi-device backup and HTML5 camera plus USB/Bluetooth HID scanner integration.',
    highlights: [
      '33+ integrated retail ERP modules spanning POS checkout, stock valuation, supplier payables, and customer dues',
      'HTML5 camera and USB/Bluetooth barcode & QR scanning with instant cart lookup',
      'Split payment reconciliation across Cash, Bank Transfer, and Mobile Financial Services (MFS)',
      'Native 58mm and 80mm thermal receipt layout printing with bilingual English and Bengali UI',
    ],
    stack: ['TypeScript', 'HTML5', 'IndexedDB', 'Firebase Sync', 'Thermal ESC/POS', 'Bilingual EN/BN'],
    artworkSrc: './src/assets/images/project_shop_pos_1797263822456.jpg',
    artworkAlt: 'Minimalist studio retail checkout counter with aluminum tablet stand, thermal receipt printer, and wireless barcode scanner',
    repoUrl: 'https://github.com/tufaful/Shop-Management-Pro',
    liveUrl: 'https://shopmanagementpro.netlify.app/',
    secondaryLiveUrl: 'https://tufaful.github.io/Shop-Management-Pro/',
    stars: 2,
    forks: 0,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-04-12T00:00:00Z',
    scopeBadgeMetric: {
      value: '33+ Modules',
      label: 'Integrated Retail ERP Scope',
    },
    architectureLayers: [
      {
        step: '01',
        layer: 'Counter UI & Bilingual Localization',
        summary:
          'Keyboard-first POS checkout layout and live English/Bengali (EN/BN) localization engineered for rapid barcode billing and minimal clicks per invoice.',
        technologies: ['HTML5', 'TypeScript', 'Responsive CSS', 'EN/BN i18n Dictionary'],
      },
      {
        step: '02',
        layer: 'Retail Domain & Accounting Engine',
        summary:
          'Handles dynamic tax/discount calculation, split payment allocation (Cash, Bank, bKash/Nagad MFS), stock movement ledgers, returns, and customer due balances.',
        technologies: ['Cart & Split-Pay Engine', 'Inventory Valuation', 'Due Ledger Rules'],
      },
      {
        step: '03',
        layer: 'Local-First IndexedDB & Cloud Sync',
        summary:
          'Writes all transactions synchronously to browser IndexedDB so checkout never blocks offline, then reconciles structured snapshots with Firebase cloud backup when online.',
        technologies: ['IndexedDB API', 'JSON Backup/Restore', 'Firebase Sync', 'PWA Offline Cache'],
      },
      {
        step: '04',
        layer: 'Hardware Peripherals & Receipt Pipeline',
        summary:
          'Integrates HTML5 camera QR/barcode scanning alongside USB/Bluetooth HID scanners and formats pixel-accurate 58mm/80mm thermal and A4 invoice prints.',
        technologies: ['HTML5 Camera Scanner', 'USB/Bluetooth HID', '58mm / 80mm Thermal Print'],
      },
    ],
    moduleGroups: [
      {
        groupTitle: 'POS Billing & Counter Operations',
        description: 'High-speed checkout tooling built for busy retail lanes.',
        modules: [
          'Barcode & QR Quick-Scan POS Terminal',
          'Split Payment Settlement (Cash, Bank & MFS)',
          'Hold/Resume Cart & Draft Quotations',
          'Sales Returns, Refunds & Exchange Adjustments',
          '58mm & 80mm Thermal Receipt + A4 Invoice Printing',
          'Discount Rules, VAT/Tax Profiles & Rounding Controls',
        ],
      },
      {
        groupTitle: 'Inventory, Purchasing & Suppliers',
        description: 'Real-time stock tracking from purchase orders to low-stock alerts.',
        modules: [
          'Product Catalog with SKU, Barcode & Category Trees',
          'Batch Stock-In, Purchase Invoices & Supplier Ledger',
          'Low-Stock Alerts, Damage/Wastage & Stock Audits',
          'Barcode Label Sheet Generator & Price Tag Printing',
          'Unit Conversion & Multi-Tier Wholesale/Retail Pricing',
          'Supplier Payables & Purchase Return Tracking',
        ],
      },
      {
        groupTitle: 'Finance, Dues & Business Intelligence',
        description: 'End-to-end daily cashbook visibility and profitability tracking.',
        modules: [
          'Customer Credit (Baki/Due) Ledger & Collection Reminders',
          'Daily Cashbook, Expense Vouchers & Cash Register Close',
          'Profit & Loss Statements and Margin Breakdown',
          'Daily, Monthly & Custom Date-Range Sales Analytics',
          'Staff Commission, Cashier Shift Logs & Activity Trail',
          'CSV / JSON Export & One-Click Ledger Snapshots',
        ],
      },
      {
        groupTitle: 'Offline Resilience & Administration',
        description: 'Zero-downtime configuration for real-world retail environments.',
        modules: [
          '100% Offline IndexedDB Persistence & Schema Migrations',
          'Optional Firebase Cloud Synchronization & Restore',
          'Instant English / Bengali (EN/BN) Interface Switching',
          'Shop Branding, Custom Receipt Headers & Footer Notes',
          'Role Permissions & Cashier Access Safeguards',
          'Encrypted Backup Export & Multi-Device Recovery',
        ],
      },
    ],
    engineeringChallenges: [
      {
        challenge:
          'Retail counters cannot freeze when store Wi-Fi drops mid-transaction or when hundreds of SKUs are searched rapidly during peak hours.',
        solution:
          'Architected the browser storage layer on top of indexed client-side IndexedDB stores with deterministic transaction queues and deferred Firebase sync.',
        impact:
          'Sub-50ms barcode lookup and uninterrupted checkout operation with zero dependency on live internet connectivity.',
      },
      {
        challenge:
          'Shopkeepers commonly receive hybrid payments (partial cash, partial bKash/Nagad MFS, remainder on customer due) that break single-method POS forms.',
        solution:
          'Built a multi-tender split settlement engine that validates payment sums atomically and posts balanced entries simultaneously to Cashbook, MFS, and Customer Due ledgers.',
        impact:
          'Eliminates manual end-of-day reconciliation discrepancies across mixed payment channels.',
      },
      {
        challenge:
          'Standard browser print dialogs distort narrow 58mm and 80mm thermal paper rolls and break Bengali script alignment.',
        solution:
          'Created dedicated CSS `@page` print templates tailored for 58mm/80mm thermal widths alongside A4 invoice layouts with clean UTF-8 EN/BN typography.',
        impact:
          'Produces crisp, hardware-ready receipts directly from any standard desktop or tablet browser without proprietary drivers.',
      },
    ],
    deploymentGuide: {
      summary:
        'Runs directly as a static progressive web application on Netlify or GitHub Pages, or locally from any static HTTP server with zero backend setup required.',
      prerequisites: [
        'Modern Chromium, Firefox, or Safari browser (IndexedDB & Camera API enabled)',
        'Optional: USB/Bluetooth HID barcode scanner and 58mm/80mm thermal printer',
        'Optional: Firebase project credentials for multi-device cloud backup',
      ],
      steps: [
        {
          label: 'Clone the repository',
          command: 'git clone https://github.com/tufaful/Shop-Management-Pro.git && cd Shop-Management-Pro',
        },
        {
          label: 'Start a local static development server',
          command: 'npx serve .',
        },
        {
          label: 'Or launch the hosted live builds directly',
          command: 'open https://shopmanagementpro.netlify.app/',
        },
      ],
      verificationNote:
        'Test offline resilience by loading the live Netlify demo, opening DevTools Network tab, enabling Offline mode, and completing a barcode sale and receipt preview.',
    },
  },
  {
    id: 'attendgate',
    repoName: 'AttendGate',
    title: 'AttendGate',
    category: 'mobile',
    categoryLabel: 'Android & Edge AI',
    roleAndScope: 'Sole Architect · Native Android Biometric Kiosk & Edge ML',
    year: '2026',
    tagline: '100% offline Android biometric face recognition and multi-modal attendance terminal.',
    summary:
      'An on-device Kotlin attendance kiosk powered by FaceNet 512 TensorFlow Lite embeddings, anti-spoofing liveness verification, hardware fingerprint fallback, and ERP/ZKTeco payroll exports.',
    overview:
      'AttendGate turns standard Android tablets and phones into enterprise-grade, 100% offline biometric attendance terminals. Combining real-time CameraX video frames, Google ML Kit face detection, and on-device FaceNet 512 TensorFlow Lite inference, it matches employees in milliseconds without sending sensitive biometric data to external clouds—while providing USB OTG fingerprint readers and cryptographic rotating QR codes as multi-modal fallbacks.',
    problem:
      'Dedicated biometric hardware terminals are expensive to deploy and brittle offline, yet organizations still require tamper-resistant check-ins, anti-spoofing, and structured payroll attendance exports.',
    architecture:
      'Built in Kotlin 2.4 with Jetpack Compose and CameraX feeding Google ML Kit face detection into an on-device FaceNet 512 TFLite model, persisted locally in Room DB with 4-role RBAC and zero cloud dependency.',
    highlights: [
      'On-device FaceNet 512 TensorFlow Lite facial matching with anti-spoofing liveness detection',
      'Multi-modal fallbacks including USB OTG fingerprint readers and 60-second rotating HMAC-SHA256 QR codes',
      'Bilingual English & Bengali voice confirmation feedback and 4-role administrative access control',
      'Direct ERP and ZKTeco-compatible attendance log exports for downstream payroll processing',
    ],
    stack: ['Kotlin 2.4', 'Jetpack Compose', 'TensorFlow Lite', 'CameraX', 'Google ML Kit', 'Room DB'],
    artworkSrc: './src/assets/images/project_attendgate_biometric_1797263823730.jpg',
    artworkAlt: 'Wall-mounted anodized aluminum and glass biometric access terminal with subtle cobalt optical lens ring',
    repoUrl: 'https://github.com/tufaful/AttendGate',
    releaseUrl: 'https://github.com/tufaful/AttendGate/releases',
    hasReleases: true,
    stars: 0,
    forks: 0,
    primaryLanguage: 'Kotlin',
    latestRelease: 'v1.0.2',
    updatedAt: '2026-04-10T00:00:00Z',
    scopeBadgeMetric: {
      value: '100% Offline',
      label: 'On-Device FaceNet 512 Edge AI',
    },
    architectureLayers: [
      {
        step: '01',
        layer: 'CameraX Capture & ML Kit Pre-Processing',
        summary:
          'Streams real-time front/rear camera frames via CameraX ImageAnalysis, runs Google ML Kit face bounding-box detection, landmark alignment, and anti-spoofing liveness checks.',
        technologies: ['CameraX', 'Google ML Kit', 'Liveness Detection', 'Kotlin Coroutines'],
      },
      {
        step: '02',
        layer: 'On-Device FaceNet 512 Inference & Matching',
        summary:
          'Generates normalized 512-dimensional facial embeddings locally using TensorFlow Lite and computes cosine/Euclidean similarity against enrolled employee templates.',
        technologies: ['TensorFlow Lite', 'FaceNet 512', 'Cosine Similarity', 'Threshold Tuning'],
      },
      {
        step: '03',
        layer: 'Multi-Modal Hardware & Cryptographic Fallbacks',
        summary:
          'Supports external USB OTG biometric fingerprint scanners and 60-second time-windowed HMAC-SHA256 rotating QR badges scanned via ZXing for challenging lighting conditions.',
        technologies: ['USB OTG Fingerprint', 'HMAC-SHA256 QR', 'ZXing', 'Text-to-Speech EN/BN'],
      },
      {
        step: '04',
        layer: 'Room DB Persistence, RBAC & Payroll Export',
        summary:
          'Stores encrypted embeddings, shift rules, and punch logs in local Room SQLite tables protected by 4-role RBAC, exporting clean ZKTeco/ERP-compatible attendance sheets.',
        technologies: ['Room DB', '4-Role RBAC', 'ZKTeco / ERP Export', 'Jetpack Compose M3'],
      },
    ],
    moduleGroups: [
      {
        groupTitle: 'Biometric Recognition & Anti-Spoofing',
        description: 'Fast, privacy-preserving on-device computer vision pipeline.',
        modules: [
          'Real-Time FaceNet 512 Embedding Extraction (TFLite)',
          'Liveness & Anti-Spoofing Verification (Photo/Screen Defense)',
          'Multi-Angle Employee Face Enrollment Wizard',
          'Configurable Similarity Threshold & Duplicate-Punch Guard',
          'Bilingual English & Bengali Voice Feedback (TTS)',
        ],
      },
      {
        groupTitle: 'Multi-Modal Attendance Fallbacks',
        description: 'Uninterrupted check-ins across factories, offices, and field sites.',
        modules: [
          'USB OTG External Fingerprint Reader Integration',
          '60-Second Rotating HMAC-SHA256 Dynamic QR Verification',
          'Manual Supervisor Override with Mandatory Audit Reason',
          'Kiosk Lock Screen Mode for Dedicated Wall-Mounted Tablets',
        ],
      },
      {
        groupTitle: 'Access Control & Organization Management',
        description: 'Structured governance for multi-department workplaces.',
        modules: [
          '4-Tier Role-Based Access Control (Super Admin, Admin, HR, Kiosk)',
          'Employee Directory, Department Tagging & Shift Assignment',
          'Device-Local PIN / Credential Protection for Settings',
          'Immutable Check-In / Check-Out Punch History Logs',
        ],
      },
      {
        groupTitle: 'ERP Integration & Payroll Exports',
        description: 'Bridges edge attendance logs cleanly into HR & payroll workflows.',
        modules: [
          'ZKTeco-Compatible Attendance Log Export Format',
          'CSV / ERP-Ready Daily & Monthly Summary Sheets',
          'Local Database Backup & Restore Package Management',
          'Signed GitHub Release APKs Built for Production Deployment',
        ],
      },
    ],
    engineeringChallenges: [
      {
        challenge:
          'Running deep facial recognition models on mid-range Android devices often causes frame drops, thermal throttling, or UI jank.',
        solution:
          'Decoupled CameraX frame analysis onto bounded background coroutine dispatchers with frame-skipping backpressure and lightweight face cropping before invoking the TFLite interpreter.',
        impact:
          'Smooth 30fps live camera preview in Jetpack Compose with sub-second employee verification entirely offline.',
      },
      {
        challenge:
          'Static employee QR badges are trivially shared via messaging apps for buddy-punching.',
        solution:
          'Implemented TOTP-style 60-second rotating QR payloads signed with HMAC-SHA256 so screenshots expire immediately and verify offline using shared secrets.',
        impact:
          'Provides a tamper-resistant non-biometric fallback without requiring internet connectivity.',
      },
      {
        challenge:
          'Organizations migrating from legacy ZKTeco wall units cannot rewrite their downstream payroll ingestion pipelines.',
        solution:
          'Added structured ZKTeco and ERP-compatible export adapters directly inside the Android Room reporting module.',
        impact:
          'Enables drop-in replacement of costly proprietary biometric hardware with standard Android tablets.',
      },
    ],
    deploymentGuide: {
      summary:
        'Install the signed release APK directly from GitHub Releases on Android 8.0+ devices, or build from source in Android Studio using Kotlin 2.4 and Gradle.',
      prerequisites: [
        'Android 8.0 (API 26) or newer device with front/rear camera (USB OTG optional for fingerprint)',
        'Android Studio Ladybug+ & JDK 17+ (if compiling from source)',
      ],
      steps: [
        {
          label: 'Clone the repository',
          command: 'git clone https://github.com/tufaful/AttendGate.git && cd AttendGate',
        },
        {
          label: 'Build a debug APK via Gradle wrapper',
          command: './gradlew assembleDebug',
        },
        {
          label: 'Or download the latest signed release APK',
          command: 'open https://github.com/tufaful/AttendGate/releases',
        },
      ],
      verificationNote:
        'Latest signed production APK releases are published directly on GitHub Releases and hydrated automatically on this page.',
    },
  },
  {
    id: 'payrollms',
    repoName: 'PayrollMS',
    title: 'PayrollMS',
    category: 'web',
    categoryLabel: 'Full-Stack Enterprise',
    roleAndScope: 'Sole Architect · Corporate HR, Attendance & Payroll Platform',
    year: '2026',
    tagline: 'Corporate HR, biometric attendance ingestion, and automated payroll management platform.',
    summary:
      'A containerized full-stack TypeScript web platform built for organizations to manage employee shifts, overtime rules, bonus cycles, granular role permissions, and multi-sheet Excel reporting.',
    overview:
      'PayrollMS streamlines end-to-end corporate workforce administration—ingesting biometric attendance data, evaluating complex shift rosters and overtime rules, computing monthly salary sheets and festival bonuses, and generating audit-ready multi-sheet Excel workbooks across 14 dedicated operational views. Packaged with Express, native Node.js SQLite, and Docker Compose, it deploys cleanly on-premise or in private clouds.',
    problem:
      'HR and finance teams spend days reconciling raw biometric punch logs, shift differentials, overtime caps, and statutory deductions across disconnected spreadsheets.',
    architecture:
      'Combines a React 19, Vite 8, and Tailwind CSS v4 frontend with an Express backend running native Node.js SQLite, automated ExcelJS/SheetJS workbook generation, and reproducible Docker Compose deployment.',
    highlights: [
      'Automated shift roster evaluation, overtime calculation, and customizable bonus disbursement rules',
      '14-view operational reporting suite with formatted multi-sheet Excel exports via ExcelJS & SheetJS',
      'Granular role-based access control separating HR operators, payroll reviewers, and executives',
      'Self-hostable architecture packaged with Docker and Docker Compose plus embedded SQLite storage',
    ],
    stack: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Express', 'Node SQLite', 'Docker'],
    artworkSrc: './src/assets/images/project_payroll_systems_1797263824942.jpg',
    artworkAlt: 'Organized modern corporate desk with silver desktop monitor displaying structured light-mode analytics charts and slate ledger',
    repoUrl: 'https://github.com/tufaful/PayrollMS',
    stars: 0,
    forks: 0,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-04-08T00:00:00Z',
    scopeBadgeMetric: {
      value: '14 Views',
      label: 'Reporting & Excel Export Suite',
    },
    architectureLayers: [
      {
        step: '01',
        layer: 'React 19 & Tailwind v4 Enterprise Client',
        summary:
          'Typed single-page workspace featuring 14 operational HR, attendance, and payroll views with responsive data tables, modal workflows, and motion-guided state feedback.',
        technologies: ['React 19', 'TypeScript', 'Vite 8', 'Tailwind CSS v4', 'Motion'],
      },
      {
        step: '02',
        layer: 'Express REST API & Granular RBAC Guard',
        summary:
          'Enforces role-scoped endpoint permissions, validates payroll cycle inputs, and runs deterministic salary, overtime, allowance, and deduction engines.',
        technologies: ['Node.js', 'Express.js', 'RBAC Middleware', 'Payroll Calculation Engine'],
      },
      {
        step: '03',
        layer: 'Native Node.js SQLite Persistence',
        summary:
          'Leverages Node built-in `node:sqlite` for zero-dependency transactional integrity across employee master records, attendance punches, shift rosters, and locked payroll runs.',
        technologies: ['node:sqlite', 'Relational Schema', 'Transactional Runs'],
      },
      {
        step: '04',
        layer: 'Spreadsheet Pipeline & Container Delivery',
        summary:
          'Generates styled multi-sheet Excel workbooks via ExcelJS and parses bulk attendance uploads with SheetJS (`xlsx`), shipped via reproducible Docker & Docker Compose images.',
        technologies: ['ExcelJS', 'SheetJS (xlsx)', 'Docker', 'Docker Compose'],
      },
    ],
    moduleGroups: [
      {
        groupTitle: 'Workforce & Organization Master',
        description: 'Centralized employee records and organizational hierarchy.',
        modules: [
          'Employee Profiles, Designations & Department Directory',
          'Salary Structures (Basic, House Rent, Medical & Allowances)',
          'Granular Role-Based Access Control (Admin, HR, Finance, Viewer)',
          'Employment Status Lifecycle & Effective Date Tracking',
        ],
      },
      {
        groupTitle: 'Biometric Attendance & Shift Rosters',
        description: 'Automated punch ingestion paired with flexible shift policies.',
        modules: [
          'Biometric Punch Log Import & Bulk Excel Ingestion (SheetJS)',
          'Multi-Shift Roster Scheduling, Grace Periods & Late Rules',
          'Leave Management, Holiday Calendars & Absence Reconciliation',
          'Automated Overtime Hour Calculation & Policy Caps',
        ],
      },
      {
        groupTitle: 'Payroll Processing & Bonus Cycles',
        description: 'Auditable monthly salary calculation and disbursement prep.',
        modules: [
          'Monthly Payroll Batch Generation & Review Workflow',
          'Festival / Performance Bonus Calculation Engine',
          'Advance Salary, Loan Deductions & Statutory Adjustments',
          'Individual Payslip Generation & Bank Advice Summaries',
        ],
      },
      {
        groupTitle: '14-View Reporting & Excel Export Suite',
        description: 'Executive visibility and formatted spreadsheet handoffs.',
        modules: [
          '14 Dedicated Operational & Analytical Reporting Views',
          'Styled Multi-Sheet Excel Workbooks Built with ExcelJS',
          'Departmental Cost Breakdown & Overtime Trend Summaries',
          'Containerized One-Command On-Premise Docker Deployment',
        ],
      },
    ],
    engineeringChallenges: [
      {
        challenge:
          'Finance departments refuse raw unformatted CSV dumps and require multi-tab Excel workbooks with column headers, totals, and bank transfer sheets.',
        solution:
          'Integrated ExcelJS on the server to assemble structured, formula-ready multi-sheet `.xlsx` workbooks alongside SheetJS for bulk attendance log parsing.',
        impact:
          'Cuts monthly payroll close preparation from days of spreadsheet wrangling to a single verified export.',
      },
      {
        challenge:
          'On-premise corporate servers often lack dedicated PostgreSQL/MySQL DBAs and need simple, portable backup routines.',
        solution:
          'Built the backend on Node.js native SQLite (`node:sqlite`) inside a Docker Compose volume so the entire database is transactional, fast, and backed up as a single file.',
        impact:
          'Zero external database licensing or tuning overhead while keeping complete relational integrity.',
      },
      {
        challenge:
          'Sensitive salary data requires strict separation between attendance clerks, HR managers, and finance approvers.',
        solution:
          'Implemented granular server-enforced RBAC guards mapped directly to navigation scopes and payroll mutation endpoints.',
        impact:
          'Prevents unauthorized salary modifications and keeps clear operational boundaries across teams.',
      },
    ],
    deploymentGuide: {
      summary:
        'Deploy locally with Node.js 22+ or spin up an isolated production container with Docker Compose in one command.',
      prerequisites: [
        'Node.js 22.5+ (for native `node:sqlite` support) and npm',
        'Optional: Docker & Docker Compose for containerized deployment',
      ],
      steps: [
        {
          label: 'Clone the repository',
          command: 'git clone https://github.com/tufaful/PayrollMS.git && cd PayrollMS',
        },
        {
          label: 'Install dependencies and start development server',
          command: 'npm install && npm run dev',
        },
        {
          label: 'Or launch production stack with Docker Compose',
          command: 'docker compose up -d --build',
        },
      ],
      verificationNote:
        'SQLite database schema initializes automatically on first startup; mount the data volume in Docker Compose to persist payroll runs across container rebuilds.',
    },
  },
  {
    id: 'tally-khata-pro',
    repoName: 'Tally-Khata-Pro',
    title: 'Tally Khata Pro',
    category: 'mobile',
    categoryLabel: 'Native Android',
    roleAndScope: 'Sole Architect · Offline-First Kotlin Ledger & CI/CD Pipeline',
    year: '2026',
    tagline: 'Offline-first native Kotlin digital ledger and customer due management application.',
    summary:
      'A lightweight, fast Android bookkeeping app designed for daily merchants to record credit/debit transactions, protect sensitive ledgers with PIN locks, and ship via automated CI/CD signed releases.',
    overview:
      'Tally Khata Pro digitizes traditional paper credit notebooks ("Tally Khata") into a snappy, offline-first native Android application built entirely with Kotlin 2.0+, Jetpack Compose, Material Design 3, and Room DB. Engineered for one-handed counter use, it guarantees accurate running balances across thousands of credit/debit entries, secures ledger privacy with an app-level PIN lock, and ships compact signed APKs via automated GitHub Actions workflows.',
    problem:
      'Paper credit ledgers are prone to calculation errors and loss, while cloud-only bookkeeping apps stall in low-bandwidth retail environments.',
    architecture:
      'Engineered with Kotlin 2.0+, Jetpack Compose, Material Design 3, Room DB for transactional ledger integrity, DataStore preferences, ProGuard/R8 release optimization, and GitHub Actions CI/CD builds.',
    highlights: [
      'Instant offline customer account ledgers with real-time credit, debit, and running balance summaries',
      'App-level PIN lock security and encrypted local preference persistence via Jetpack DataStore',
      'Clean Material Design 3 interface optimized for one-handed speed during busy counter hours',
      'Automated GitHub Actions CI/CD pipeline producing ProGuard/R8-shrunk signed release APKs',
    ],
    stack: ['Kotlin 2.0+', 'Jetpack Compose', 'Room DB', 'Material Design 3', 'DataStore', 'GitHub Actions'],
    artworkSrc: './src/assets/images/project_tally_ledger_1797263825295.jpg',
    artworkAlt: 'Minimalist flagship smartphone displaying light geometric financial ledger on concrete plinth beside metallic pen',
    repoUrl: 'https://github.com/tufaful/Tally-Khata-Pro',
    releaseUrl: 'https://github.com/tufaful/Tally-Khata-Pro/releases',
    hasReleases: true,
    stars: 0,
    forks: 0,
    primaryLanguage: 'Kotlin',
    latestRelease: 'v1.0.0',
    updatedAt: '2026-03-28T00:00:00Z',
    scopeBadgeMetric: {
      value: 'CI/CD Signed',
      label: 'ProGuard/R8 Native Android Release',
    },
    architectureLayers: [
      {
        step: '01',
        layer: 'Jetpack Compose & Material 3 Presentation',
        summary:
          'Declarative single-activity Compose UI with lifecycle-aware ViewModels and unidirectional StateFlow pipelines for instant balance updates without visual flicker.',
        technologies: ['Kotlin 2.0+', 'Jetpack Compose', 'Material Design 3', 'StateFlow'],
      },
      {
        step: '02',
        layer: 'Transactional Ledger & Balance Engine',
        summary:
          'Computes running customer dues, net receivable/payable totals, and chronological audit histories atomically via reactive Room queries.',
        technologies: ['Kotlin Coroutines', 'Flow Queries', 'Balance Aggregator'],
      },
      {
        step: '03',
        layer: 'Room DB & Jetpack DataStore Persistence',
        summary:
          'Stores structured customer and transaction entities locally in Room SQLite while persisting PIN security flags and user preferences asynchronously in DataStore.',
        technologies: ['Room DB', 'SQLite', 'Jetpack DataStore', 'PIN Security'],
      },
      {
        step: '04',
        layer: 'ProGuard/R8 Optimization & GitHub Actions CI/CD',
        summary:
          'Automates release compilation, R8 code/resource shrinking, keystore signing, and GitHub Release APK publishing on every version tag.',
        technologies: ['GitHub Actions', 'Gradle Kotlin DSL', 'ProGuard / R8', 'Signed APKs'],
      },
    ],
    moduleGroups: [
      {
        groupTitle: 'Customer Accounts & Credit/Debit Ledger',
        description: 'Fast daily bookkeeping for neighborhood shops and distributors.',
        modules: [
          'Customer Directory with Instant Search & Net Due Indicators',
          'One-Tap Credit (Given) and Debit (Received) Transaction Entry',
          'Chronological Running Balance History per Customer',
          'Transaction Notes, Timestamps & Safe Entry Editing',
        ],
      },
      {
        groupTitle: 'Portfolio Summary & Quick Insights',
        description: 'Clear financial posture at a single glance.',
        modules: [
          'Dashboard Summary of Total Receivables vs. Total Payables',
          'Filtered Views for Outstanding Dues & Settled Accounts',
          'Real-Time Reactive Balance Recalculation on Every Mutation',
        ],
      },
      {
        groupTitle: 'Device Privacy & Offline Architecture',
        description: 'Built for privacy and zero-internet reliability.',
        modules: [
          'App-Level PIN Lock Gate with DataStore Preference Storage',
          '100% Local Room DB Storage — No Mandatory Cloud Sign-In',
          'Lifecycle-Aware State Preservation Across Screen Rotations',
        ],
      },
      {
        groupTitle: 'Automated Build & Release Engineering',
        description: 'Production-grade Android delivery discipline.',
        modules: [
          'GitHub Actions CI/CD Release Tag Pipeline',
          'ProGuard / R8 Minification & Resource Shrinking',
          'Direct Downloadable Signed APKs via GitHub Releases',
        ],
      },
    ],
    engineeringChallenges: [
      {
        challenge:
          'Merchants share counter phones with staff or family members and need quick privacy protection without slow cloud logins.',
        solution:
          'Built a lightweight offline PIN lock screen backed by Jetpack DataStore that protects ledger screens immediately on resume.',
        impact:
          'Keeps business credit records private while maintaining sub-second app startup.',
      },
      {
        challenge:
          'Budget Android phones used in retail shops have limited storage and RAM, punishing bloated APKs and heavy background sync services.',
        solution:
          'Adopted pure Kotlin + Jetpack Compose with aggressive ProGuard/R8 shrinking and zero third-party ad/analytics SDKs.',
        impact:
          'Produces a tiny, responsive signed APK that runs smoothly even on entry-level Android hardware.',
      },
      {
        challenge:
          'Manual APK signing and uploading makes versioned releases error-prone.',
        solution:
          'Configured an automated GitHub Actions CI/CD workflow that compiles, shrinks, signs, and attaches verified APKs to tagged GitHub Releases.',
        impact:
          'Guarantees reproducible, auditable release artifacts for every tagged version.',
      },
    ],
    deploymentGuide: {
      summary:
        'Download the signed release APK from GitHub Releases for immediate installation on Android devices, or open the Gradle project in Android Studio.',
      prerequisites: [
        'Android device running Android 7.0+ (for signed APK installation)',
        'Android Studio & JDK 17+ (for building from source)',
      ],
      steps: [
        {
          label: 'Clone the repository',
          command: 'git clone https://github.com/tufaful/Tally-Khata-Pro.git && cd Tally-Khata-Pro',
        },
        {
          label: 'Compile a local debug build',
          command: './gradlew assembleDebug',
        },
        {
          label: 'Or download the signed v1.0.0 release APK',
          command: 'open https://github.com/tufaful/Tally-Khata-Pro/releases',
        },
      ],
      verificationNote:
        'Automated release builds are published via GitHub Actions on every release tag and linked directly above.',
    },
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01.',
    title: 'Full-Stack Web Engineering',
    description:
      'Architecting responsive, type-safe web platforms with React 19, Next.js, TypeScript, and Tailwind CSS backed by resilient Node.js, Express, Laravel, or Python services.',
    focusAreas: ['React 19 & Next.js', 'REST & API Design', 'Role-Based Access Control'],
  },
  {
    index: '02.',
    title: 'Native & Cross-Platform Mobile',
    description:
      'Building production Android applications in Kotlin and Jetpack Compose—including on-device TensorFlow Lite vision pipelines—alongside Flutter and React Native apps.',
    focusAreas: ['Kotlin & Jetpack Compose', 'On-Device ML & CameraX', 'Flutter & React Native'],
  },
  {
    index: '03.',
    title: 'Offline-First & Data Architecture',
    description:
      'Designing schemas and synchronization workflows across PostgreSQL, MySQL, SQLite, Room DB, IndexedDB, MongoDB, Firebase, and Supabase so software stays reliable offline.',
    focusAreas: ['IndexedDB & Room DB', 'SQL & NoSQL Modeling', 'Cloud Sync Workflows'],
  },
  {
    index: '04.',
    title: 'Practical Business Systems',
    description:
      'Shipping domain-heavy operational tools featuring barcode/QR billing, split payment accounting, thermal receipt printing, Excel reporting, and bilingual English/Bengali UX.',
    focusAreas: ['POS & Inventory Systems', 'Payroll & Reporting', 'Bilingual EN/BN UX'],
  },
];

export const TECH_STACK: TechGroup[] = [
  {
    category: 'Languages',
    items: ['TypeScript', 'JavaScript (ES6+)', 'Kotlin', 'Dart', 'Java', 'Python', 'PHP', 'C / C++'],
  },
  {
    category: 'Web Frontend & Backend',
    items: ['React 19', 'Next.js', 'Tailwind CSS v4', 'Vite', 'Node.js', 'Express', 'Laravel', 'HTML5 / CSS3'],
  },
  {
    category: 'Mobile & Edge AI',
    items: ['Android (Kotlin / Java)', 'Jetpack Compose', 'Flutter', 'React Native', 'CameraX', 'TensorFlow Lite', 'Google ML Kit'],
  },
  {
    category: 'Databases & Offline Storage',
    items: ['PostgreSQL', 'MySQL', 'SQLite', 'Room DB', 'IndexedDB', 'MongoDB', 'Firebase', 'Supabase'],
  },
  {
    category: 'DevOps & Delivery',
    items: ['Docker & Compose', 'GitHub Actions CI/CD', 'Git', 'GitHub Pages', 'Netlify', 'ProGuard / R8'],
  },
];
