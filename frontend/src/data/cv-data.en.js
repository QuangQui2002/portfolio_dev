/* =====================================================================
 *  BẢN TIẾNG ANH của cv-data.js
 *  Chỉ chứa phần chữ cần dịch, ghép đè lên cv-data.js khi chọn English.
 *  Mảng được ghép THEO THỨ TỰ: phần tử thứ 1 ở đây dịch cho phần tử thứ 1 bên cv-data.js…
 *  → Thêm / xoá / đổi thứ tự mục bên cv-data.js thì sửa tương ứng ở đây.
 *  Mục nào không có ở đây thì giữ nguyên tiếng Việt.
 * ===================================================================== */
export default {
  profile: {
    roles: ['Software Engineer', 'Full-Stack Developer', 'Node.js · Express · MySQL', 'AI-Assisted Development', 'Problem Solver'],
    intro: 'I love exploring and learning, and I focus on building what I care about — turning ideas into products that actually run.',
    summary:
      'Full-Stack–oriented Software Engineer who builds most kinds of web applications, from the interface to the backend (Node.js, Express.js, MySQL). I use AI agents (Codex, Claude, Cursor, Antigravity…) throughout the development process to work faster and ship better quality. Proactive in finding bugs, proposing system improvements, and always ready to learn new technologies.',
    location: 'Ho Chi Minh City, Vietnam',
  },

  experience: [
    {
      period: '10/2023 – Present',
      points: [
        'Build most of the web applications: from internal systems to websites and other web apps.',
        'Full-stack development: UI, APIs and databases; building and polishing software features.',
        'Use AI agents (Codex, Claude, Cursor, Antigravity…) across the whole workflow: analysis, coding, review and debugging.',
      ],
    },
    {
      points: ['Contributed to project development.', 'Found and reported bugs.', 'Proposed fixes and system improvements.'],
    },
  ],

  education: [
    { school: 'Tra Vinh University', major: 'Information Technology', period: '2026 – Present' },
    { school: 'Cao Thang Technical College', major: 'Information Technology' },
  ],

  skills: [{}, {}, {}, {}, { group: 'Tools' }, {}],

  projects: [
    {
      description:
        'A management system for a language center: students, teachers, classes, teaching schedules, attendance and day-to-day operations.',
      highlights: [
        'Built student, teacher and class management.',
        'Developed teaching and class schedule management.',
        'Built attendance tracking and learning progress monitoring.',
        'Developed assignments, documents and announcements.',
        'Designed the REST API and integrated the MySQL database.',
        'Deployed on a Linux VPS with Nginx and PM2.',
      ],
    },
    {
      name: 'Kinh Phật (Buddhist Sutras)',
      description:
        'A mobile app (Android / iOS) for reading Buddhist sutras, mantras, rituals and prayers, fully offline, with sutra-chanting and dharma-talk audio and a recitation counter.',
      highlights: [
        'Library in 4 categories: Sutras, Mantras, Rituals & Verses, Prayers; plus Recently read and Favorites.',
        'Reader: adjustable font size, 3 background themes (Light / Old paper / Night), remembers where you left off.',
        'Search titles and full text, with or without Vietnamese diacritics.',
        'Audio: chanting and dharma talks by album, background playback with notification controls, skip ±, 0.75x–1.5x speed, resumes where you stopped.',
        'Recitation counter: a 108-bead mala, gentle vibration on each tap, lifetime total saved.',
        'Material Design UI with dark mode; new texts are added as .txt files, no code changes needed.',
      ],
    },
    {
      name: 'Sổ Quán (Shop Ledger)',
      description:
        'Point-of-sale (POS) software for cafés and small restaurants: counter sales, receipt printing, menu, staff and revenue reports. Demo UI for "Danny Coffee".',
      highlights: [
        'Sales screen: filter by category, search, several open orders at once, per-item notes (less ice, less sugar…).',
        'Discounts (%) and VAT, cash or bank-transfer payments.',
        'Prints POS-size receipts with a Wi-Fi QR code; search receipt history by date and reprint.',
        'Category and menu management: prices, photos, on-sale / sold-out status.',
        'Dashboard and reports over any date range: daily revenue, payment methods, best sellers.',
        'Manager / staff roles: staff only see Sales, Categories and Receipts.',
        'Store settings: name, address, logo, login background and the UI accent color.',
      ],
      tech: ['JavaScript', 'HTML/CSS', 'REST API'],
    },
    {
      description: 'A Windows desktop app that locks apps and shortcuts behind a password, protecting privacy and helping you stay focused.',
      highlights: [
        'Protect any .exe file or .lnk shortcut, with a separate password per app.',
        'Process monitoring blocks protected apps from being opened directly — a password is required first.',
        'Toggle protection, quick launch, change password or remove protection per app.',
        'Settings: start with Windows, start hidden, hide on close (protection keeps running), master password for PassBee itself.',
        'Modern UI with Vietnamese / English support.',
      ],
      tech: ['Windows Desktop', 'Process Monitor', 'Bilingual VI / EN'],
    },
    {
      description: 'An app for drafting and organizing lesson outlines.',
      highlights: ['Organizes lesson content into a clear structure.'],
    },
  ],

  services: [
    {
      title: 'Websites & landing pages',
      desc: 'Sites for individuals, shops and small businesses: great on every device, fast, and easy to find on Google.',
      items: ['Responsive design', 'Basic SEO & social sharing', 'Contact form, maps, social links'],
    },
    {
      title: 'Online stores',
      desc: 'Your own online shop: customers browse and order, you manage every order in one place.',
      items: ['Cart & checkout', 'Product & order management', 'Bank transfer & QR payments'],
    },
    {
      title: 'Web management apps',
      desc: 'Software tailored to your workflow: point of sale, training centers, internal tools.',
      items: ['Sign-in & roles', 'Reports & statistics', 'Receipt printing, data export'],
    },
    {
      title: 'Mobile apps',
      desc: 'Phone apps for your customers or staff, sharing the same data as your website.',
      items: ['Android & iOS', 'Data synced with your website', 'Help publishing to Google Play & App Store'],
    },
    {
      title: 'UI & graphic design',
      desc: 'Easy-to-use interfaces that match your brand, plus a fresh look for older sites and apps.',
      items: ['Website & app design (UI/UX)', 'Logos, banners, social media images', 'Redesign of existing interfaces'],
    },
    {
      title: 'Desktop apps',
      desc: 'Software that runs directly on Windows: utilities, internal tools, counter software.',
      items: ['Installs on Windows', 'Automates repetitive tasks', 'Vietnamese / English interface'],
    },
    {
      title: 'AI chatbots & automation',
      desc: 'Bring AI to your website and daily work: answer customers, handle repetitive tasks, send alerts.',
      items: ['Chatbot that answers from your own data', 'Email & Telegram notifications', 'Workflow automation'],
    },
    {
      title: 'APIs & backend',
      desc: 'REST APIs with Node.js / Express, MySQL database design and third-party integrations.',
      items: ['Node.js · Express · MySQL', 'Database design', 'Third-party integrations'],
    },
    {
      title: 'Deployment & maintenance',
      desc: 'Get your product running in production and keep it healthy: VPS, domains, bug fixes, new features.',
      items: ['Linux VPS · Nginx · PM2', 'Render · Vercel', 'Fixes & upgrades'],
    },
  ],

  uses: [
    {
      group: 'Coding & AI',
      items: [
        { desc: 'My main editor.' },
        { desc: 'AI agents for requirements analysis, coding, review and debugging.' },
        { desc: 'Source control and project hosting.' },
      ],
    },
    {
      group: 'Go-to stack',
      items: [
        { desc: 'Backend and REST APIs.' },
        { desc: 'Databases.' },
        { desc: 'This website is built with Vue 3 + Vite.' },
        { desc: 'UI for management systems.' },
      ],
    },
    {
      group: 'Deployment',
      items: [{ desc: 'Running Node.js apps reliably on my own servers.' }, { desc: 'Quick deploys for websites and side projects.' }],
    },
  ],

  now: {
    items: [
      'Working as a Software Engineer, building web applications.',
      'Studying Information Technology at Tra Vinh University.',
      'Taking on freelance website and web app projects.',
      'Rebuilding this personal site with Vue 3 + Express.',
    ],
  },
};
