/* Every fact here comes from Johnson's CV, his GitHub repos or the Primary SIMS docs.
   areas  -> counts on the radar chart (projects per area)
   langs  -> counts on the power-up cards (projects per language)
   skills -> the skill filter */
window.PROJECTS = [
  {
    id: 'transfers', tldr: {"problem": "Does big transfer spending buy better football than buying smart?", "built": "A Python and PostgreSQL pipeline over two data sources, plus a seven-page Power BI report.", "result": "Fee and output were unrelated. Brighton paid about half as much per minute played."}, repo: "mufc-brighton-transfer-efficiency", title: 'Does transfer money buy performance?', arc: 'Data Arc', kicker: 'Personal project',
    stack: 'Python, Pandas, NumPy, PostgreSQL, Power BI',
    areas: ['data', 'database'], langs: ['python', 'sql'], skills: 'python sql postgresql powerbi',
    img: 'assets/img/mufc-summary.jpg',
    summary: 'A Manchester United fan settles an argument with data: does big transfer spending buy better football than Brighton’s buy-cheap, develop, sell approach?',
    sections: [
      { h: 'The data', items: ['Transfermarkt and FBref, Premier League, 2022/23 to 2025/26.', '47 paid signings across both clubs; 38 played enough (450+ league minutes) to be rated.'] },
      { h: 'How I built it', items: ['Python scripts (Pandas, NumPy) to clean both sources.', 'A matching table linking every FBref player-season to its Transfermarkt record: all 234 accounted for.', '14 numbered SQL scripts, from raw schemas to analysis views, plus validation checks on every rebuild.', 'Players are rated only against their own position, per 90 minutes, so defenders aren’t judged on goals.', 'A seven-page Power BI report whose layout is generated from code.'] },
      { h: 'What I found', items: ['Fee and output were essentially unrelated across 38 rated signings (rank correlation −0.08).', 'Brighton paid €8.2m in fees per 1,000 league minutes; United paid €15.6m.', '13 of United’s 19 rated signings performed below their fee rank.', 'All seven of Brighton’s strong-value buys were midfielders costing €31.5m or less.'] },
      { h: 'Limits', items: ['These are associations, not causes. Fees are transfer fees only, not total cost.', 'FBref removed its advanced stats (xG and others) in January 2026, so they could not be used.'] }
    ],
    links: [{ t: 'Code and findings on GitHub', u: 'https://github.com/johnsonnyimbo/mufc-brighton-transfer-efficiency' }]
  },
  {
    id: 'covid', tldr: {"problem": "What really happened with cases, deaths and vaccines worldwide, 2020 to 2021?", "built": "PostgreSQL analysis with CTEs, window functions and views, plus a live-formula Excel dashboard.", "result": "A 23× vaccination gap between rich and poor countries, and two query bugs caught and fixed."}, repo: "Covid-Analysis-Project", title: 'COVID-19 Global Monitor', arc: 'Data Arc', kicker: 'Personal project',
    stack: 'PostgreSQL, SQL, Excel',
    areas: ['data', 'database'], langs: ['sql'], skills: 'sql postgresql excel',
    img: 'assets/img/covid-cases.jpg',
    summary: 'Cases, deaths and vaccinations worldwide from January 2020 to April 2021, answered twice: in PostgreSQL and in an interactive Excel workbook.',
    sections: [
      { h: 'How I built it', items: ['85,171 daily records across 219 locations, analysed with joins, CTEs, window functions and views.', 'Six reusable views ready for Power BI or Tableau.', 'An Excel workbook where every total, rate and ranking is a live formula, with a country explorer.'] },
      { h: 'Bugs I caught', items: ['A missing continent filter that inflated global daily totals about three times.', 'A doses-based “percent vaccinated” that reached 208% for Gibraltar; replaced with a people-based measure.'] },
      { h: 'What I found', items: ['In countries with GDP per person of $30,000 or more, 27.7% had a first dose; under $5,000 it was 1.2%: a 23× gap.', 'Europe and North America held 58.6% of reported deaths with 17.3% of the world’s population.'] }
    ],
    links: [{ t: 'Code on GitHub', u: 'https://github.com/johnsonnyimbo/Covid-Analysis-Project' }]
  },
  {
    id: 'nashville', tldr: {"problem": "A 56,477-row property file too messy to analyse.", "built": "Four reproducible SQL scripts with nine validation checks.", "result": "A clean table, 104 duplicates removed, and 12 silently dropped sales recovered."}, repo: "nashville-housing-data-cleaning", title: 'Nashville Housing Data Cleaning', arc: 'Data Arc', kicker: 'Personal project',
    stack: 'PostgreSQL, SQL, Git',
    areas: ['data', 'database'], langs: ['sql'], skills: 'sql postgresql',
    summary: 'A messy 56,477-row property sales file turned into a clean, verifiable table with four reproducible scripts.',
    sections: [
      { h: 'What I did', items: ['Converted text dates and prices to proper types.', 'Filled 29 missing addresses with a self-join on parcel ID.', 'Standardised 451 mixed Y/N values and removed 104 duplicate sales.', 'Split owner addresses into street, city and state.'] },
      { h: 'The catch', items: ['12 sales were being silently dropped because their prices were stored as text like “$178,500”. I added a price-cleaning step to recover them.', 'Nine validation checks verify the cleaned table after every run.'] }
    ],
    links: [{ t: 'Code on GitHub', u: 'https://github.com/johnsonnyimbo/nashville-housing-data-cleaning' }]
  },
  {
    id: 'bikes', tldr: {"problem": "Which customers buy bikes?", "built": "An Excel clean-up, pivot tables with slicers, and a three-chart dashboard.", "result": "A clear view of how age, income and commute distance relate to buying."}, repo: null, title: 'Bike Buyers Analysis', arc: 'Data Arc', kicker: 'Personal project',
    stack: 'Microsoft Excel',
    areas: ['data'], langs: [], skills: 'excel',
    summary: 'Who buys bikes? A customer dataset cleaned and explored in Excel.',
    sections: [
      { h: 'What I did', items: ['Cleaned a 1,026-row dataset and removed 26 duplicates.', 'Standardised categories and built age groups with nested IF formulas.', 'Pivot tables with slicers for marital status, education and region.', 'A three-chart dashboard on how age, income and commute distance relate to buying a bike.'] }
    ],
    links: []
  },
  {
    id: 'sims', tldr: {"problem": "Primary schools need one place for pupils, results, fees and parents.", "built": "A Laravel and Supabase system with five roles, rules enforced twice, and Kiswahili support.", "result": "Pilot-ready, with 348 automated tests and no critical or high security defects found."}, repo: null, title: 'Primary SIMS', arc: 'School Arc', kicker: 'Built solo',
    stack: 'Laravel 13, PHP, plain JavaScript and CSS, Supabase, PostgreSQL',
    areas: ['backend', 'frontend', 'database'], langs: ['php', 'javascript', 'sql'], skills: 'laravel php javascript sql postgresql',
    img: 'assets/img/sims-dashboard.jpg',
    summary: 'A school information system for Tanzanian primary schools, Standard I to VII: pupils and families, attendance, results and report cards, fees, transport, notices and a parent portal.',
    sections: [
      { h: 'What stands out', items: ['Every access rule is enforced twice: by Laravel and by PostgreSQL row-level security, so a parent only ever sees their own children.', 'Results move draft, ready, published. Published marks lock, and every correction needs a reason and is logged.', 'Five roles (head teacher, teacher, bursar, transport officer, parent), and one account can work across several schools.', 'One-page A4 report cards with logo, signature and stamp.', 'English and Kiswahili, on phones and desktops, with no build step.'] },
      { h: 'Quality', items: ['348 automated tests, plus separate tests for the database rules.', 'My own security and QA audits: no critical or high-severity defects found.'] },
      { h: 'Status', items: ['Pilot-ready on test data. Not yet in use at a real school. The repository is private.'] }
    ],
    links: []
  },
  {
    id: 'msaada', tldr: {"problem": "In an emergency, finding the nearest ambulance is slow.", "built": "Spatial queries, live tracking and SMS/USSD for people without smartphones.", "result": "In development."}, repo: null, title: 'Msaada Chap Chap', arc: 'Side story', kicker: 'In development',
    stack: 'Laravel, PostgreSQL + PostGIS, WebSockets, SMS/USSD',
    areas: ['backend', 'database'], langs: ['php', 'sql', 'javascript'], skills: 'laravel php sql postgresql', dev: true,
    summary: 'An emergency dispatch platform for Tanzania connecting patients, ambulance drivers and hospitals.',
    sections: [
      { h: 'What it does', items: ['Finds the nearest available ambulance with PostGIS spatial queries.', 'Tracks drivers live and pushes alerts over WebSockets.', 'Reaches people without smartphones through SMS and USSD (Beem Africa API).', 'Separate portals for patients, drivers, hospitals and admins.'] },
      { h: 'Status', items: ['In development. I’m the lead developer and architect.'] }
    ],
    links: []
  },
  {
    id: 'attendance', tldr: {"problem": "Students sign in for absent friends.", "built": "Laravel logic that checks the timetable and the classroom's GPS radius.", "result": "A QR scan only counts in the right room at the right time."}, repo: null, title: 'Smart QR and GPS Attendance', arc: 'Side story', kicker: 'Final-year project, team of five',
    stack: 'PHP, Laravel, MySQL, GPS geofencing',
    areas: ['backend', 'database'], langs: ['php', 'sql'], skills: 'laravel php sql mysql',
    summary: 'Attendance that can’t be faked by a friend: a QR scan only counts in the right class, at the right time, in the right room.',
    sections: [
      { h: 'My part', items: ['Team lead developer on the backend.', 'Wrote the Laravel verification logic: a dynamic QR code is checked against the active timetable, and the phone’s coordinates against the classroom’s GPS radius.', 'Helped restructure the proposal and prepare the defence presentation.'] }
    ],
    links: []
  },
  {
    id: 'retail', tldr: {"problem": "Small shops need to keep track of stock and sales.", "built": "A native Android app with Firebase sign-in, roles and Firestore data.", "result": "Low-stock alerts, sales reports and one-tap supplier calls."}, repo: "Retail-Inventory-Hub", title: 'Retail Inventory Hub', arc: 'Side story', kicker: 'Personal project',
    stack: 'Java, Android, Firebase Auth, Cloud Firestore',
    areas: ['mobile', 'database'], langs: ['java'], skills: 'java firebase',
    summary: 'A stock and sales app for shops, built natively for Android.',
    sections: [
      { h: 'What it does', items: ['Staff sign in with Firebase; each user’s role controls what they see.', 'Products, sales and users live in Cloud Firestore.', 'Low-stock notifications and sales reports.', 'Call or text a supplier straight from their record.'] }
    ],
    links: [{ t: 'Code on GitHub', u: 'https://github.com/johnsonnyimbo/Retail-Inventory-Hub' }]
  },
  {
    id: 'cart', tldr: {"problem": "IFM students needed a simple way to buy and sell to each other.", "built": "A full-stack PHP and MySQL marketplace, built alone.", "result": "Listings, cart, checkout, orders, messaging and an admin area, with secure forms."}, repo: null, title: 'Campus Cart', arc: 'Side story', kicker: 'Built solo',
    stack: 'PHP, MySQL, JavaScript, HTML, CSS',
    areas: ['backend', 'frontend', 'database'], langs: ['php', 'javascript', 'sql'], skills: 'php javascript sql mysql',
    summary: 'A marketplace where IFM students buy and sell to each other.',
    sections: [
      { h: 'What I built', items: ['The whole stack alone: frontend, backend and database design.', 'Sign-up and login, listings with images, cart, checkout with a mock payment, orders, messaging and an admin area.', 'Mobile-first interface.'] },
      { h: 'Security', items: ['Hashed passwords, prepared SQL statements and CSRF protection on forms.'] }
    ],
    links: []
  }
];

/* Power-up cards. Titles are playful; everything listed is evidenced in the projects above. */
window.POWERS = [
  { id: 'python', name: 'Python', kanji: '蛇', title: 'Pandas Pipeline', aura: '#00F0FF',
    unlocks: ['Pandas and NumPy for cleaning', 'Matching players across two data sources', 'Scripts that rebuild a Power BI report', 'Validation checks on every run'] },
  { id: 'javascript', name: 'JavaScript', kanji: '雷', title: 'Zero-Build Frontend', aura: '#FFD23F',
    unlocks: ['Plain JavaScript, no framework or build step', 'Mobile-first interfaces', 'WebSockets for live tracking (in development)', 'Interactive dashboard charts in Primary SIMS'] },
  { id: 'php', name: 'PHP', kanji: '城', title: 'Laravel Fortress', aura: '#FF2A3C',
    unlocks: ['Laravel 13 with Blade', 'Rules enforced twice: app and database', 'CSRF, hashed passwords, prepared queries', '348 passing tests in Primary SIMS'] },
  { id: 'java', name: 'Java', kanji: '鋼', title: 'Android Arsenal', aura: '#7CFF6B',
    unlocks: ['Native Android SDK app', 'Firebase Auth with user roles', 'Cloud Firestore data', 'Notifications, calls and SMS from the app'] },
  { id: 'sql', name: 'SQL', kanji: '核', title: 'Query Domain', aura: '#B98CFF',
    unlocks: ['PostgreSQL and PostGIS', 'Row-level security policies', 'CTEs, window functions and views', 'Cleaning pipelines with validation checks'] }
];
