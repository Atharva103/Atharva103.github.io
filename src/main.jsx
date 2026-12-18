import { StrictMode, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import SkillConstellation from './SkillConstellation';
import ContentTransition from './ContentTransition';
import LivingStarfield from './LivingStarfield';
import RocketReturn from './RocketReturn';
import ContactForm from './ContactForm';
import LifeVisitLoader from './LifeVisitLoader';
import { initializePortfolioRoutes, navigatePortfolio, portfolioPage, PORTFOLIO_ROUTE_EVENT } from './portfolioRoutes';
import { InteriorAtmosphere } from './InteriorUniverse';
import FilmChapter from './FilmChapter';
import { LaunchSequence, JourneyTransition, needsLaunch } from './SpaceJourney';
import './styles.css';
import './mission-archive.css';
import './interior-atmosphere.css';
import './experience-planets.css';
import './milestones.css';
import './universe-film.css';

const roles = ['AI/ML Engineer', 'Software Engineer', 'Full-Stack Developer'];

const contactQuotes = [
  {
    text: '“A great discovery solves a great problem but there is a grain of discovery in the solution of any problem.”',
    author: 'George Pólya · How to Solve It',
    source: 'https://mathshistory.st-andrews.ac.uk/Extras/Polya_How_to_solve_it/'
  },
  {
    text: '“Looking back, we were the luckiest people in the world; there was no choice but to be pioneers.”',
    author: 'Margaret Hamilton · On the Apollo software team',
    source: 'https://news.mit.edu/2026/margaret-hamilton-computing-pioneer-dies-1007'
  },
  {
    text: '“Far better an approximate answer to the right question … than an exact answer to the wrong question.”',
    author: 'John W. Tukey · The Future of Data Analysis',
    source: 'https://www.cs.utexas.edu/~shivaram/readings/b2hd-Tukey1962.html'
  },
  {
    text: '“But the pursuit of simplicity is one of the most difficult and challenging activities of the human mind.”',
    author: 'C. A. R. Hoare · Quoted by Edsger W. Dijkstra',
    source: 'https://www.cs.utexas.edu/~EWD/transcriptions/EWD12xx/EWD1287.html'
  }
];

function RotatingContactQuote() {
  const [activeQuote, setActiveQuote] = useState(0);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let interval;
    const syncMotionPreference = () => {
      window.clearInterval(interval);
      if (!motionPreference.matches) {
        interval = window.setInterval(() => {
          if (document.visibilityState === 'visible') {
            setActiveQuote((current) => (current + 1) % contactQuotes.length);
          }
        }, 10000);
      }
    };
    syncMotionPreference();
    motionPreference.addEventListener('change', syncMotionPreference);

    return () => {
      window.clearInterval(interval);
      motionPreference.removeEventListener('change', syncMotionPreference);
    };
  }, []);

  const quote = contactQuotes[activeQuote];
  return (
    <figure className="contact-quote" aria-live="off">
      <blockquote key={quote.text} cite={quote.source} className="contact-quote-copy">{quote.text}</blockquote>
      <figcaption key={quote.author} className="contact-quote-author">{quote.author}</figcaption>
    </figure>
  );
}

const projectCover = (kicker, title) => {
  const escapeXml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const artwork = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#292523"/><stop offset="1" stop-color="#101010"/></linearGradient><pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#ffffff" stroke-opacity=".045"/></pattern></defs><path fill="url(#bg)" d="M0 0h600v450H0z"/><path fill="url(#grid)" d="M0 0h600v450H0z"/><path d="M54 86v278" stroke="#d84739" stroke-width="3"/><text x="78" y="113" fill="#e65345" font-family="monospace" font-size="15" letter-spacing="3">${escapeXml(kicker)}</text><text x="78" y="220" fill="#f4f4f4" font-family="Arial,sans-serif" font-size="34" font-weight="700">${escapeXml(title)}</text><path d="M78 252h100" stroke="#d84739" stroke-width="2"/><text x="78" y="343" fill="#aaa" font-family="monospace" font-size="12" letter-spacing="2">ENGINEERING PROJECT</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(artwork)}`;
};

const projects = [
  { title: "Atharva's Universe — Interactive Portfolio", type: 'Personal', label: 'This portfolio', image: '/images/project-previews/atharva-launch.png', imageFit: 'contain', galleryImages: ['/images/project-previews/atharva-launch.png', '/images/project-previews/atharva-portfolio.png', '/images/project-previews/atharva-life.png'], galleryAlts: ['Launch page with its inference console and Earth horizon', 'Technical portfolio homepage with its cosmic theme', 'Personal Life portfolio with an interactive sunset landscape'], tags: ['React', 'Three.js', 'WebGL', 'JavaScript', 'CSS'], description: 'A responsive portfolio connecting an interactive technical showcase with a personal, scroll-driven sunset-to-night experience. Includes a cinematic Earth launch, a skills constellation and an animated landscape.', result: 'Brings technical work and personal storytelling together through responsive layouts, lightweight procedural animation and reduced-motion support.' },
  { title: 'Weapon Recognition System', type: 'Academic', label: 'Major project', image: '/images/Weapon_Recognition.png', preview: '/images/project-previews/Weapon_Recognition.jpg', tags: ['Python', 'Machine Learning', 'Computer Vision'], description: 'A real-time AI/ML system that detects firearms and generates alerts for security and defence applications.' },
  { title: 'Image Cartoonification', type: 'Academic', label: 'Minor project', image: '/images/Image_Cartoonification.png', preview: '/images/project-previews/Image_Cartoonification.jpg', tags: ['Python', 'OpenCV', 'Image Processing'], description: 'Creative image and video transformation using OpenCV filtering techniques and visual feature extraction.' },
  { title: 'Vehicle Counting & Classification', type: 'Industry', label: 'AI/ML internship', image: '/images/Vehicel_Detection.png', preview: '/images/project-previews/Vehicel_Detection.jpg', tags: ['Python', 'YOLO', 'OpenCV'], description: 'A live traffic-feed system running at approximately 20 FPS with custom tracking logic for vehicle counting and type differentiation.' },
  { title: 'Natural Language Translation Engine', type: 'Hackathon', label: 'Smart India Hackathon winner', image: '/images/Multilingual_Assistant.png', preview: '/images/project-previews/Multilingual_Assistant.jpg', tags: ['Python', 'NLP', 'Speech Processing'], description: 'An AI-driven multilingual information system for Indian Railways across voice announcements, IVRS, chatbots and web interfaces.' },
  { title: 'Automatic Image Captioning', type: 'Academic', label: 'Deep learning', image: '/images/Image_captioning.png', preview: '/images/project-previews/Image_captioning.jpg', tags: ['Python', 'CNN', 'LSTM'], description: 'A CNN and LSTM pipeline that generates human-like descriptions for images.' },
  { title: 'Urban Security System', type: 'Hackathon', label: 'Smiths Detection winner', image: '/images/Urban_Security_System.png', preview: '/images/project-previews/Urban_Security_System.jpg', tags: ['Python', 'Detection', 'Recognition'], description: 'An AI-based public-space security system combining knife detection, face recognition and human behaviour analysis.' },
  { title: 'OpenCV Food Classification', type: 'Industry', label: 'Eumentis internship', image: '/images/Food_Recognition.png', preview: '/images/project-previews/Food_Recognition.jpg', tags: ['OpenCV', 'CNN', 'Inference'], description: 'A food classification system with preprocessing, model training and real-time image inference.' },
  { title: 'Theory Paper Automation', type: 'Personal', label: 'Automation concept', image: '/images/Theory_Paper_Automation.png', preview: '/images/project-previews/Theory_Paper_Automation.jpg', tags: ['AI', 'Automation', 'NLP'], description: 'An automation concept for reducing repetitive evaluation and processing work with intelligent systems.' },
  { title: 'DavaShow', type: 'Engineering', label: 'Engineering Project', image: '/images/DavaShow_1.png', imageFit: 'contain', galleryImages: ['/images/DavaShow_1.png', '/images/DavaShow_2.png', '/images/DavaShow_3.png'], galleryAlts: ['DavaShow movie browsing screen', 'DavaShow movie details and booking screen', 'DavaShow recommended movies screen'], tags: ['ASP.NET Core', 'Angular', 'Entity Framework Core', 'SQL Server', 'SignalR'], description: 'A movie-ticket booking platform for theatre setup, screen and seat pricing, seat locking, and customer booking and cancellation workflows.', result: 'Connects theatre, admin, and customer workflows across ticket booking and cancellation.' },
  { title: 'AnalyticalTool', type: 'Engineering', label: 'Engineering Project', image: '/images/Analytical_Tool_1.png', imageFit: 'contain', galleryImages: ['/images/Analytical_Tool_1.png', '/images/Analytical_Tool_2.png', '/images/Analytical_Tool_3.png'], galleryAlts: ['AnalyticalTool analytics dashboard', 'AnalyticalTool upload history', 'AnalyticalTool data assistant'], tags: ['ASP.NET Core', 'Angular', 'MySQL', 'Entity Framework Core', 'ClosedXML'], description: 'An Excel analytics platform for template and column mapping, tracked upload batches, duplicate detection, and chart generation.', result: 'Turns validated Excel uploads into traceable analytics and charts.' },
  { title: 'TeamFit — Workforce Planner', type: 'Engineering', label: 'Engineering Project', image: '/images/Insync_hakathon.png', imageFit: 'contain', galleryImages: ['/images/TeamFit_2.png', '/images/TeamFit_3.png'], galleryAlts: ['TeamFit planner assistant interface', 'TeamFit opportunity pipeline and staffing confidence dashboard'], extraGalleryImages: [{ src: '/images/TeamFit_Architecture.png', alt: 'TeamFit system architecture diagram', label: 'View system architecture diagram' }], galleryLayout: 'stacked-landscape', tags: ['C#', 'ASP.NET Core', 'Entity Framework Core', 'SQL Server', 'Angular'], description: 'A workforce planning tool for searching talent, assessing staffing risks and capability gaps, testing what-if scenarios, and comparing deterministic team options.', result: 'Compares team options using role coverage, availability, recommendation scores, and risk signals.' },
  { title: 'E_commerce MVC', type: 'Engineering', label: 'Engineering Project', image: '/images/E_Commerce_1.png', imageFit: 'contain', galleryImages: ['/images/E_Commerce_2.png', '/images/E_Commerce_3.png'], galleryAlts: ['E-commerce product listing', 'E-commerce featured product categories'], galleryLayout: 'stacked-landscape', tags: ['C#', 'ASP.NET MVC', 'Entity Framework 6', '.NET Framework 4.7.2', 'MVC'], description: 'An ASP.NET MVC storefront with product and category browsing, product details, a shopping cart, checkout, and order management.', result: 'Supports the customer flow from product discovery through checkout and order review.' }
];

const normalizeTechnology = (value) => value.toLowerCase().replace(/[^a-z0-9#+]+/g, '');

const experiences = [
  { date: 'Aug 2026 - Present', role: 'Software Developer', company: 'Endava', companyUrl: 'https://www.endava.com/', logo: '/images/endava.png', location: 'Bengaluru', detail: 'Integrated a Retrieval-Augmented Generation (RAG) pipeline into enterprise software and engineered a scalable staging pipeline for million-row datasets.' },
  { date: 'Aug 2025 - Aug 2026', role: 'Associate Software Developer', company: 'Endava', companyUrl: 'https://www.endava.com/', logo: '/images/endava.png', location: 'Bengaluru', detail: 'Built enterprise-grade full-stack applications with ASP.NET Core, Angular and SQL Server. Applied SpecKit to turn business needs into technical specifications and led knowledge-sharing sessions.' },
  { date: 'Jan 2025 - May 2025', role: 'Associate Software Developer Intern', company: 'Endava', companyUrl: 'https://www.endava.com/', logo: '/images/endava.png', location: 'Remote', detail: 'Developed responsive front-end interfaces with HTML, CSS, JavaScript and Angular while contributing to Java and MySQL backend integration.' },
  { date: 'Jun 2024 - Aug 2024', role: 'AI/ML Intern', company: 'Autotechnik India Pvt. Ltd.', companyUrl: 'https://www.autotechnik.in/', logo: '/images/autotechnik-mark.svg', location: 'Pune', detail: 'Developed a real-time YOLO vehicle detection and classification system for live traffic feeds, with custom tracking logic for vehicle counts.' },
  { date: 'Mar 2024 - May 2024', role: 'AI/ML Intern', company: 'Eumentis Informatics Pvt. Ltd.', companyUrl: 'https://eumentis.com/', logo: '/images/eumentis-white.png', location: 'Pune', detail: 'Built an OpenCV and CNN food classification system with data preprocessing, model training and real-time inference.' },
  { date: 'Sep 2023 - Nov 2023', role: 'AI/ML Intern', company: 'Eduskills', logo: '/images/eduskills-logo-white.png', location: 'Remote', detail: 'Worked on machine learning, data preprocessing, feature engineering, model evaluation, NLP and computer vision tasks.' }
];

const flightCraft = ['pathfinder', 'orbiter', 'shuttle', 'interceptor', 'scout', 'satellite'];
const organizationPlanets = {
  Endava: 'ember',
  'Autotechnik India Pvt. Ltd.': 'alloy',
  'Eumentis Informatics Pvt. Ltd.': 'ocean',
  Eduskills: 'dawn',
};

const skills = {
  Technical: [
    { title: 'Languages', items: ['Python', 'Java', 'C', 'C++', 'C#', 'JavaScript', 'TypeScript'] },
    { title: 'Frontend', items: ['HTML5', 'CSS3', 'Angular'] },
    { title: 'Backend', items: ['MVC', 'ASP.NET Core', 'Entity Framework Core', 'Microservices'] },
    { title: 'AI/ML', items: ['Artificial Intelligence', 'Machine Learning', 'Computer Vision', 'NLP', 'Deep Learning', 'OpenCV', 'YOLO', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'LLMs', 'RAG', 'MCP'] },
    { title: 'GenAI & Agents', items: ['Generative AI', 'AI Agents', 'Agentic AI', 'RAG', 'LLMs'] },
    { title: 'Data & APIs', items: ['MySQL', 'MongoDB', 'REST APIs'] },
    { title: 'Engineering', items: ['SpecKit', 'System Design'] },
  ],
  'Soft skills': [
    { title: 'Collaboration & communication', items: ['Teamwork & Collaboration', 'Communication', 'Leadership'] },
    { title: 'Thinking & growth', items: ['Problem Solving', 'Critical Thinking', 'Adaptability'] },
  ],
  'Tools & platforms': [
    { title: 'Development tools', items: ['Git', 'GitHub', 'Azure DevOps', 'Docker', 'Linux', 'Postman', 'Swagger'] },
    { title: 'Cloud', items: ['AWS'] },
    { title: 'Security', items: ['Cyber Security', 'Ethical Hacking'] },
  ]
};

const certifications = [
  { name: 'Eumentis - Internship Completion', image: '/images/euments.jpg' },
  { name: 'TechSaksham - IR4.0 Foundation', image: '/images/tech.jpg' },
  { name: 'EduSkills - Intelligent Automation', image: '/images/ml.jpg' },
  { name: 'Endava Internship', image: '/images/int_end.jpg' },
  { name: 'AWS Certified Cloud Practitioner', image: '/images/Cloud_Practioner.png' },
  { name: 'Red Hat System Administration II', image: '/images/red.jpg' },
  { name: 'Introduction to Cyber Security - Cisco', image: '/images/cyber.jpg' },
  { name: 'AWS - Machine Learning', image: '/images/aws.jpg' },
  { name: 'MATLAB - Course Completion', image: '/images/mat.jpg' },
  { name: 'IBM - Data Science', image: '/images/ibm.jpg' },
  { name: 'Blue Prism - Foundation Training', image: '/images/blu.jpg' },
  { name: 'Autotechnik - Internship Completion', image: '/images/auto.jpg' },
  { name: 'Infosys - Basics of Python', image: '/images/py.jpg' },
  { name: 'Blue Prism - Associate Developer', image: '/images/associ.jpg' },
  { name: 'Techathon 2024 - Participation', image: '/images/techathon.jpg' },
  { name: 'ASSCET - Appreciation', image: '/images/asscet.jpg' },
  { name: 'Smart India Hackathon 2023 - Winner', image: '/images/sih_win.jpg' },
  { name: 'Databricks Lakeflow Knowledge Badges', image: '/images/Databricks_Certified.png', url: 'https://credentials.databricks.com/profile/atharvalokhande704799/wallet' },
  { name: 'Databricks Certified Generative AI Engineer Associate', image: '/images/Gen_AI_.jpg', url: 'https://credentials.databricks.com/bdc13816-8f6f-40ac-b3f9-7326d7738618#acc.tYFP9WqH' },
  { name: 'AWS Certified AI Practitioner', image: '/images/AWS_AI_Practioner.png', url: 'https://www.credly.com/badges/a499dd9c-4fce-4de2-b8d4-288863bb3c02/public_url' },
  { name: 'Gemini Enterprise Deployment Partner Specialist', image: '/images/certified-partner-specialist-gemini-enterprise-depl.png', url: 'https://www.credly.com/badges/4f0a7acb-cb1b-47d7-af25-785822c84622/public_url' },
  { name: 'Deploy Gemini with Workspace Data Sources and Model Armor', image: '/images/deploy-gemini-with-workspace-data-sources-and-model.png', url: 'https://www.credly.com/badges/ccf6c403-77a8-490f-89af-9753c6dd9435/public_url' },
  { name: 'Add Agents to Gemini', image: '/images/add-agents-to-gemini.png', url: 'https://www.credly.com/badges/3c570f64-ef4f-4457-b937-0d0805184849/public_url' },
  { name: 'Govern Agent Access with Gemini platform', image: '/images/govern-agent-access-with-gemini-platform.png', url: 'https://www.credly.com/badges/da71418a-33ec-4523-8a02-6ac6dd6d988b/public_url' }
];

const preferredSecondRow = [
  'AWS Certified AI Practitioner',
  'Databricks Certified Generative AI Engineer Associate',
  'AWS Certified Cloud Practitioner',
  'Add Agents to Gemini'
];
const preferredSecondRowItems = preferredSecondRow.map((name) => certifications.find((cert) => cert.name === name));
certifications.splice(4, certifications.length - 4, ...preferredSecondRowItems, ...certifications.slice(4).filter((cert) => !preferredSecondRow.includes(cert.name)));

const achievements = [
  { title: 'Smart India Hackathon Winner 2023', kicker: 'SIH 2023', distinction: 'National winner', featured: true, text: 'National winner among 50,000+ teams for a Railway Ministry solution.', date: 'Dec 21, 2023', location: 'PSNA, Dindigul, Tamil Nadu', image: '/images/sih_img.jpg', video: '/videos/SIH.mp4' },
  { title: 'Smiths Detection Hackathon Winner', kicker: 'Smiths Detection · 2024', distinction: 'National winner', featured: true, text: 'National winner for a deep-learning threat detection solution.', date: 'Mar 07, 2024', location: 'Smiths Detection, Pune', image: '/images/smith_img.jpg', video: '/videos/Smiths.mp4' },
  { title: 'Endava InSync 2026 — Top 10', kicker: 'Endava InSync · 2026', distinction: 'Top 10 · Team lead', featured: true, text: 'Led a team selected among the top 10 teams from India at Endava InSync Hackathon 2026.', date: 'Aug 23, 2026', location: 'Bengaluru', image: '/images/endava.png', logo: 'endava' },
  { title: 'Project to Product Winner', kicker: 'E-Cell MITAOE', distinction: 'Competition winner', text: 'Won the E-Cell MITAOE competition among 80+ teams and received an incubation opportunity.', date: 'Jun 15, 2024', location: 'E-Cell, MIT AOE, Pune', image: '/images/ecell.jpg', logo: 'ecell' }
];

function Icon({ children }) {
  return <span className="icon-mark" aria-hidden="true">{children}</span>;
}

function RoleLine({ role, active, ready }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!active || !ready) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timeout;
    const start = () => {
      window.clearTimeout(timeout);
      if (motion.matches) return;
      setShown(0);
      let count = 0;
      const write = () => {
        count++;
        setShown(count);
        if (count < role.length) timeout = window.setTimeout(write, 54);
      };
      timeout = window.setTimeout(write, 90);
    };
    start();
    motion.addEventListener('change', start);
    return () => {
      window.clearTimeout(timeout);
      motion.removeEventListener('change', start);
    };
  }, [active, ready, role]);

  let letterIndex = 0;
  const caretPosition = role.slice(0, shown).trimEnd().length;
  return <span aria-hidden="true" className={active ? 'is-active' : undefined} data-typed={shown === role.length || undefined}>
    {role.split(/( )/).map((part, partIndex) => {
      if (part === ' ') {
        letterIndex++;
        return ' ';
      }
      return <span className="hero-role-word" key={partIndex}>
        {Array.from(part, (letter, position) => {
          const index = ++letterIndex;
          return <span className="hero-letter" key={position}
            data-unwritten={index > shown || undefined} data-caret={index === caretPosition || undefined}>{letter}</span>;
        })}
      </span>;
    })}
  </span>;
}

function TypedRole({ activeRole, ready }) {
  return <h1 aria-label="Atharva Lokhande — AI/ML Engineer and Software Engineer">
    {roles.map((role, index) => <RoleLine key={`${role}:${index === activeRole}`} role={role} active={index === activeRole} ready={ready} />)}
  </h1>;
}

const skyCharts = {
  skills: [[8, 41], [24, 21], [43, 25], [58, 42], [77, 26], [91, 32], [97, 13]]
};

function SkyChart({ points }) {
  return <div className="sky-chart">
    {points.map(([x, y], index) => {
      const next = points[index + 1];
      return <div className="sky-coordinate" key={x} style={{ '--sky-x': `${x}%`, '--sky-y': `${y / .6}%` }}>
        {next && <span className="sky-course" style={{
          '--course-length': `${Math.hypot(next[0] - x, next[1] - y)}%`,
          '--course-angle': `${Math.atan2(next[1] - y, next[0] - x)}rad`,
          '--course-index': index,
          '--course-count': points.length - 1
        }} />}
        <i className="sky-point" />
      </div>;
    })}
  </div>;
}

const meteorPosition = (index) => ({
  '--meteor-left': `${8 + Math.random() * 68}%`,
  '--meteor-top': `${5 + index * 18 + Math.random() * 12}%`,
  '--meteor-speed': `${12 + Math.random() * 11}s`,
  '--meteor-phase': `${-Math.random() * 22}s`,
});

function CosmicSky({ scene }) {
  const [meteors] = useState(() => Array.from({ length: 5 }, (_, index) => meteorPosition(index)));
  const points = skyCharts[scene];
  const showsOrbit = ['home', 'experience', 'projects'].includes(scene);
  return <><div className="cosmic-sky" data-scene={scene} aria-hidden="true">
    <div className="cosmic-atmosphere" />
    <div className="cosmic-nebula"><span /><span /></div>
    <div className="cosmic-stars" />
    <div className="cosmic-twinkles">
      <span /><span /><span /><span /><span /><span />
    </div>
    <div className="cosmic-dust" />
    {scene === 'skills' && <div className="cosmic-equations"><span>θₜ₊₁ = θₜ − η∇L(θₜ)</span><span>Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V</span></div>}
    {points && <SkyChart points={points} />}
    {showsOrbit && <div className="cosmic-orbits"><span className="cosmic-satellite" /></div>}
    {scene !== 'skills' && <div className="cosmic-feature"><span /><span /><span /></div>}
  </div>
    <div className="cosmic-meteors" aria-hidden="true">
      {meteors.map((style, index) => <span className="cosmic-shooting-star" style={style} key={index}
        onAnimationIteration={(event) => {
          const next = meteorPosition(index);
          event.currentTarget.style.setProperty('--meteor-left', next['--meteor-left']);
          event.currentTarget.style.setProperty('--meteor-top', next['--meteor-top']);
        }} />)}
    </div>
  </>;
}

function ProjectVisual({ project }) {
  return <div className="project-visual" aria-hidden="true">
    <span className="project-visual-kicker">{project.visualLabel}</span>
    <strong>{project.title}</strong>
    <span className="project-visual-caption">PROJECT PREVIEW</span>
  </div>;
}

function usePointerTilt() {
  const frame = useRef(0);
  const motion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)'), []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return {
    onPointerMove: (event) => {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      const node = event.currentTarget;
      const bounds = node.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
      const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));
      const image = node.classList.contains('project-card') ? node.querySelector('.project-image') : null;
      const imageBounds = image?.getBoundingClientRect();
      const onImage = imageBounds && event.clientX >= imageBounds.left && event.clientX <= imageBounds.right && event.clientY >= imageBounds.top && event.clientY <= imageBounds.bottom;
      const lightX = onImage ? Math.max(0, Math.min(100, (event.clientX - imageBounds.left) / imageBounds.width * 100)) : 50;
      const lightY = onImage ? Math.max(0, Math.min(100, (event.clientY - imageBounds.top) / imageBounds.height * 100)) : 50;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        node.style.setProperty('--tilt-x', `${x * 1.5}deg`);
        node.style.setProperty('--tilt-y', `${y * -1.5}deg`);
        node.style.setProperty('--card-light-x', `${(x + 1) * 50}%`);
        node.style.setProperty('--card-light-y', `${(y + 1) * 50}%`);
        if (node.classList.contains('project-card')) {
          node.style.setProperty('--light-x', `${lightX}%`);
          node.style.setProperty('--light-y', `${lightY}%`);
          node.style.setProperty('--project-light', onImage ? '1' : '0');
        }
      });
    },
    onPointerLeave: (event) => {
      cancelAnimationFrame(frame.current);
      const node = event.currentTarget;
      node.style.setProperty('--tilt-x', '0deg');
      node.style.setProperty('--tilt-y', '0deg');
      node.style.setProperty('--project-light', '0');
      node.style.removeProperty('--card-light-x');
      node.style.removeProperty('--card-light-y');
    }
  };
}

function Reveal({ children, className = '', delay = 0 }) {
  const element = useRef(null);
  const tilt = usePointerTilt();

  useEffect(() => {
    const node = element.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    node.classList.add('is-pending');
    const show = () => {
      node.classList.remove('is-pending');
      if (className.split(/\s+/).includes('skills-reveal')) node.classList.add('is-revealed');
      observer.disconnect();
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) show();
    }, { threshold: 0.08 });
    const onMotionChange = () => { if (motion.matches) show(); };
    observer.observe(node);
    motion.addEventListener('change', onMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
      node.classList.remove('is-pending', 'is-revealed');
    };
  }, []);

  const tracksPointer = className.split(/\s+/).some((name) =>
    ['project-card', 'achievement-card', 'certificate-card'].includes(name)
  );
  return <div ref={element} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` }}
    onPointerMove={tracksPointer ? tilt.onPointerMove : undefined}
    onPointerLeave={tracksPointer ? tilt.onPointerLeave : undefined}>{children}</div>;
}

function SectionHeading({ eyebrow, title, text, light = false, current = false }) {
  return <Reveal className={`section-heading ${light ? 'light' : ''}${current ? ' is-current' : ''}`}>
    <span className="eyebrow">{eyebrow}</span>
    <h2>{title}</h2>
    <p>{text}</p>
  </Reveal>;
}

function ProjectDestinations({ project }) {
  const destinations = [[project.githubUrl || project.github, 'GitHub'], [project.liveUrl || project.demoUrl, 'Live demo']]
    .filter(([url]) => typeof url === 'string' && /^https?:\/\//.test(url));
  if (!destinations.length) return null;
  return <nav className="mission-destinations" aria-label={`${project.title} links`}>
    {destinations.map(([url,label]) => <a href={url} key={label} target="_blank" rel="noopener noreferrer">{label}<Icon>↗</Icon></a>)}
  </nav>;
}

function MissionCard({ project, highlightedTechnologies, index, onSelect }) {
  const matched = highlightedTechnologies && project.tags.some(tag => highlightedTechnologies.some(technology => normalizeTechnology(tag) === normalizeTechnology(technology)));
  return <Reveal className={`project-card mission-card${project.imageFit === 'contain' ? ' image-fit-contain' : ''}${highlightedTechnologies ? ` ${matched ? 'skill-match' : 'skill-dim'}` : ''}`} delay={(index % 3) * 55}>
    <button className="mission-open" type="button" onClick={() => onSelect(project)} aria-label={`View ${project.title}`}>
      <div className="project-image"><img src={project.preview ?? project.image} alt="" width={960} height={540} loading="lazy" decoding="async" /><span className="project-arrow" aria-hidden="true">↗</span></div>
      <div className="project-info">
        <div className="mission-card-meta"><span className="project-type">{project.type}</span><span className="mission-project-label">{project.label}</span></div>
        <h3>{project.title}</h3>
        <p className="mission-description">{project.description}</p>
        <div className="tag-row">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        <span className="mission-detail-link">Explore project <Icon>↗</Icon></span>
      </div>
    </button>
    <ProjectDestinations project={project} />
  </Reveal>;
}

function CertificateCard({ cert, index, onSelect }) {
  const isCredlyBadge = cert.url?.includes('credly.com/badges/');
  const issuer = cert.name.startsWith('AWS') ? 'Amazon Web Services' : isCredlyBadge ? 'Google Cloud' : 'Databricks';
  return <Reveal className={`certificate-card${isCredlyBadge ? ' certificate-card-badge' : ''}`} delay={(index % 3) * 65}>
    {cert.url ? <a href={cert.url} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${cert.name} on ${isCredlyBadge ? 'Credly' : 'Databricks'} (opens in a new tab)`}>
      <div className="certificate-image"><img src={cert.image} alt="" loading="lazy" decoding="async" /></div>
      <div className="certificate-info"><span><span>{issuer}</span><span className="certificate-verify">Verify <Icon>↗</Icon></span></span><h3>{cert.name}</h3></div>
    </a> : <button type="button" onClick={() => onSelect({ title: cert.name, image: cert.image, label: 'Certification', certificate: true })} aria-label={`View certificate: ${cert.name}`}>
      <div className="certificate-image"><img src={cert.image} alt="" loading="lazy" decoding="async" /></div>
      <div className="certificate-info"><span>Certification <Icon>↗</Icon></span><h3>{cert.name}</h3></div>
    </button>}
  </Reveal>;
}

function getFeaturedCertificateCount() {
  // Match the one- and two-column phone layouts in styles.css.
  if (window.matchMedia('(max-width: 360px)').matches) return 1;
  if (window.matchMedia('(max-width: 600px)').matches) return 2;
  return 8;
}

function CertificateGallery({ onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const [featuredCount, setFeaturedCount] = useState(getFeaturedCertificateCount);
  const displayedCertifications = [...certifications];
  if (featuredCount <= 2) {
    const awsIndex = displayedCertifications.findIndex((cert) => cert.name === 'AWS Certified AI Practitioner');
    if (awsIndex > 0) {
      [displayedCertifications[0], displayedCertifications[awsIndex]] = [displayedCertifications[awsIndex], displayedCertifications[0]];
    }
  }

  useEffect(() => {
    const breakpoints = ['(max-width: 360px)', '(max-width: 600px)'].map((query) => window.matchMedia(query));
    const updateFeaturedCount = () => setFeaturedCount(getFeaturedCertificateCount());
    breakpoints.forEach((query) => query.addEventListener('change', updateFeaturedCount));
    updateFeaturedCount();
    return () => breakpoints.forEach((query) => query.removeEventListener('change', updateFeaturedCount));
  }, []);

  return <>
    <div className="certificate-grid certificate-grid-featured">{displayedCertifications.slice(0, featuredCount).map((cert, index) =>
      <CertificateCard cert={cert} index={index} key={cert.image} onSelect={onSelect} />
    )}</div>
    <div className="certificate-controls">
      <p role="status">Showing {expanded ? certifications.length : featuredCount} of {certifications.length} certificates</p>
      <button type="button" className="button certificate-toggle" aria-expanded={expanded} aria-controls="more-certificates" onClick={() => setExpanded((open) => !open)}>
        {expanded ? 'View less' : `View more (${certifications.length - featuredCount})`}<Icon>↓</Icon>
      </button>
    </div>
    <ContentTransition changeKey={expanded} className="certificate-list-transition">
      <div id="more-certificates" hidden={!expanded}>
        {expanded && <>
          <div className="certificate-grid">{displayedCertifications.slice(featuredCount).map((cert, index) =>
            <CertificateCard cert={cert} index={index} key={cert.image} onSelect={onSelect} />
          )}</div>
          <a className="credly-profile-link" href="https://www.credly.com/users/atharva-lokhande.bebd5351" target="_blank" rel="noopener noreferrer">
            View more on Credly
          </a>
        </>}
      </div>
    </ContentTransition>
  </>;
}

function DetailDialog({ item, onClose }) {
  const dialog = useRef(null);
  const imageViewerClose = useRef(null);
  const imageOpener = useRef(null);
  const [closing, setClosing] = useState(false);
  const [expandedImage, setExpandedImage] = useState(null);
  const openImage = (src, alt, event) => { imageOpener.current = event.currentTarget; setExpandedImage({ src, alt }); };
  const requestClose = () => {
    if (closing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onClose();
    else setClosing(true);
  };

  useEffect(() => {
    const node = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    const keepFocusInside = (event) => {
      if (event.key !== 'Tab' || event.target.closest?.('.image-viewer')) return;
      const controls = [...node.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex="0"]')];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    node.addEventListener('keydown', keepFocusInside);
    return () => {
      node.removeEventListener('keydown', keepFocusInside);
      node.close();
      document.body.style.overflow = previousOverflow;
      const returnFocus = imageOpener.current || previousFocus;
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!expandedImage) return undefined;
    imageViewerClose.current = dialog.current?.querySelector('.image-viewer-close');
    imageViewerClose.current?.focus();
    const returnFocus = imageOpener.current;
    return () => {
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) requestAnimationFrame(() => returnFocus.focus({ preventScroll: true }));
    };
  }, [expandedImage]);

  return <dialog ref={dialog} className={`detail-dialog ${item.certificate ? 'certificate-dialog' : ''}${item.video ? ' video-detail-dialog' : ''}${expandedImage ? ' has-expanded-image' : ''}`} data-closing={closing || undefined}
    aria-labelledby={item.video ? undefined : 'dialog-title'}
    aria-label={item.video ? `${item.title} video` : undefined}
    onAnimationEnd={(event) => { if (event.target === event.currentTarget && event.animationName === 'dialog-out') onClose(); }}
    onCancel={(event) => { event.preventDefault(); requestClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}>
    <div className="dialog-body">
      <button type="button" className="modal-close" onClick={requestClose} aria-label="Close details" autoFocus>×</button>
      {item.video ? <div className="achievement-video-media">
        <video className="achievement-video" controls autoPlay playsInline preload="metadata" aria-label={`${item.title} video`} onLoadedMetadata={(event) => {
          const video = event.currentTarget;
          if (video.videoWidth && video.videoHeight) {
            video.style.setProperty('--video-aspect', video.videoWidth / video.videoHeight);
          }
        }}>
          <source src={item.video} type="video/mp4" />
          Your browser does not support video playback.
        </video>
      </div> : <div className={`dialog-image${item.galleryImages ? ' has-gallery' : item.image && !item.certificate && item.imageFit !== 'contain' ? ' is-full-bleed' : ''}`}>
        {item.galleryImages ? <>
          <div className={`dialog-gallery${item.galleryLayout ? ` is-${item.galleryLayout}` : ''}`} role="group" aria-label={`${item.title} screenshots`}>
            {item.galleryImages.map((image, index) => {
              const alt = item.galleryAlts?.[index] || `${item.title} screenshot ${index + 1}`;
              return <figure key={image}>
                <img src={image} alt={alt} />
                <button type="button" className="gallery-expand" aria-label={`Expand ${alt}`} onClick={(event) => openImage(image, alt, event)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H4v5M16 3h4v5M20 16v5h-4M8 21H4v-5" /></svg>
                </button>
              </figure>;
            })}
          </div>
          {item.extraGalleryImages?.length > 0 && <div className="gallery-extra-actions">
            {item.extraGalleryImages.map((image) => <button type="button" className="gallery-extra-action" key={image.src} onClick={(event) => openImage(image.src, image.alt, event)}>{image.label}<span aria-hidden="true">↗</span></button>)}
          </div>}
        </> : item.image ? <figure className="dialog-single-image">
          <img className={item.imageFit === 'contain' ? 'project-image-fit-contain' : undefined} src={item.image} alt={item.certificate ? item.title : ''} />
          {!item.certificate && <button type="button" className="gallery-expand" aria-label={`Expand ${item.title} image`} onClick={(event) => openImage(item.image, `${item.title} image`, event)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H4v5M16 3h4v5M20 16v5h-4M8 21H4v-5" /></svg>
          </button>}
        </figure> : <ProjectVisual project={item} />}
      </div>}
      {!item.video && <div className="modal-content">
        {!item.tags && <span className="project-type">{item.video ? 'Achievement video' : item.label}</span>}
        <h2 id="dialog-title">{item.title}</h2>
        {item.video ? <p>Relive the achievement.</p> : item.tags ? <ol className="project-flow" aria-label="Project flow">
          {[
            ['Problem', item.title],
            ['Approach', item.description],
            ['Model / Technology', item.tags.join(' · ')],
            ['Result', item.result || item.label]
          ].map(([step, detail], index) => <li key={step} style={{ '--flow-step': index }}>
            <span className="project-flow-label">{step}</span><span className="project-flow-detail">{detail}</span>
          </li>)}
        </ol> : item.description && <p>{item.description}</p>}
        {item.tags && <ProjectDestinations project={item} />}
        {item.certificate && <a className="button button-ghost" href={item.image} target="_blank" rel="noreferrer">Open full-size certificate <Icon>↗</Icon></a>}
      </div>}
    </div>
    {expandedImage && <div className="image-viewer" role="dialog" aria-modal="true" aria-label={expandedImage.alt}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setExpandedImage(null); }
        else if (event.key === 'Tab') { event.preventDefault(); event.stopPropagation(); imageViewerClose.current?.focus(); }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) setExpandedImage(null); }}>
      <button type="button" className="image-viewer-close" aria-label="Close expanded image" autoFocus onClick={() => setExpandedImage(null)}>×</button>
      <figure><img src={expandedImage.src} alt={expandedImage.alt} /><figcaption>{expandedImage.alt}</figcaption></figure>
    </div>}
  </dialog>;
}

function App() {
  const [siteLoading, setSiteLoading] = useState(needsLaunch);
  useEffect(() => {
    // A returning root visit still skips the intro, as it did before.
    if (!siteLoading && portfolioPage() === 'launch') navigatePortfolio('tech', { replace: true, hash: location.hash || '#home' });
    const sync = () => {
      const page = portfolioPage();
      if (page === 'life') return;
      setHeroEntering(page === 'tech');
      setSiteLoading(page === 'launch');
    };
    window.addEventListener(PORTFOLIO_ROUTE_EVENT, sync);
    window.addEventListener('popstate', sync);
    return () => { window.removeEventListener(PORTFOLIO_ROUTE_EVENT, sync); window.removeEventListener('popstate', sync); };
  }, []);
  const [heroEntering, setHeroEntering] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavigation, setMobileNavigation] = useState(() => window.matchMedia('(max-width: 900px)').matches);
  const [activeRole, setActiveRole] = useState(0);
  const [hoveredTechnologies, setHoveredTechnologies] = useState(null);
  const [selectedTechnologies, setSelectedTechnologies] = useState(null);
  const [projectFilter, setProjectFilter] = useState('All');
  const [projectsExpanded, setProjectsExpanded] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [showTop, setShowTop] = useState(false);
  const [atPageEnd, setAtPageEnd] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const spaceJourney = useRef({ approach:0, passage:0, arrival:1, phase:'idle' });
  const launchOpener = useRef(null);
  const highlightedTechnologies = selectedTechnologies ?? hoveredTechnologies;
  const nav = useRef(null);
  const menuButton = useRef(null);
  const readingProgress = useRef(null);
  const progressRing = useRef(null);
  const timeline = useRef(null);

  useEffect(() => {
    // Native fragment scrolling can happen before React has mounted its sections.
    const fragment = window.location.hash;
    if (!fragment || fragment === '#home') return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === fragment) {
        (document.getElementById(`${fragment.slice(1)}-content`) || document.getElementById(fragment.slice(1)))?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 900px)');
    const update = () => { setMobileNavigation(query.matches); setMenuOpen(false); };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')].reverse();
    const skies = sections.map((section) => ({ section, sky: section.querySelector('.cosmic-sky'), visible: false }));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMotion = window.matchMedia('(max-width:900px) and (pointer:coarse)').matches;
    let mobileScrollState = {};
    const timelineElement = timeline.current;
    const markers = [...timelineElement.querySelectorAll('.timeline-marker')];
    const clampProgress = (value) => Math.min(1, Math.max(0, value));
    let lastReached = -1;
    let markerOffsets = [];
    let frame = 0;
    const measureTimeline = () => {
      const start = timelineElement.getBoundingClientRect().top + timelineElement.clientTop;
      markerOffsets = markers.map((marker) => {
        const bounds = marker.getBoundingClientRect();
        return bounds.top + bounds.height / 2 - start;
      });
      const firstCenter = markerOffsets[0] ?? 0;
      const lastCenter = markerOffsets.at(-1) ?? firstCenter;
      timelineElement.style.setProperty('--timeline-start', `${firstCenter}px`);
      timelineElement.style.setProperty('--timeline-length', `${lastCenter - firstCenter}px`);
      return start;
    };
    let needsMeasurement = true;
    const updateScroll = () => {
      frame = 0;
      const viewportHeight = window.innerHeight;
      const boundary = viewportHeight * .35;
      let current;
      for (const scene of skies) {
        const { section, sky } = scene;
        const bounds = section.getBoundingClientRect();
        if (!current && bounds.top <= boundary) current = section;
        scene.inView = bounds.bottom > 0 && bounds.top < viewportHeight;
        scene.passage = clampProgress((viewportHeight - bounds.top) / (viewportHeight + Math.min(bounds.height, viewportHeight)));
      }
      const scrollY = window.scrollY;
      const range = document.documentElement.scrollHeight - viewportHeight;
      const progress = range > 0 ? clampProgress(scrollY / range) : 0;
      const timelineTop = needsMeasurement
        ? measureTimeline()
        : timelineElement.getBoundingClientRect().top + timelineElement.clientTop;
      needsMeasurement = false;

      if (mobileMotion) {
        const next = { section: current?.id || 'home', top: scrollY > 500, end: range - scrollY < 120 && scrollY > 500, header: scrollY > 50 };
        if (next.section !== mobileScrollState.section) setActiveSection(next.section);
        if (next.top !== mobileScrollState.top) setShowTop(next.top);
        if (next.end !== mobileScrollState.end) setAtPageEnd(next.end);
        if (next.header !== mobileScrollState.header) setHeaderScrolled(next.header);
        mobileScrollState = next;
      } else {
        setActiveSection(current?.id || 'home');
        setShowTop(scrollY > 500);
        setAtPageEnd(range - scrollY < 120 && scrollY > 500);
        setHeaderScrolled(scrollY > 50);
      }
      for (const scene of skies) {
        const { sky, inView, passage } = scene;
        const animate = inView && !motion.matches && !mobileMotion;
        if (animate !== scene.visible) {
          sky.toggleAttribute('data-moving', animate);
          scene.visible = animate;
        }
        if (!animate) continue;
        const depth = passage - .5;
        const orbitAngle = Math.PI * (1.27 + depth * 1.4);
        sky.style.setProperty('--star-shift', `${depth * 30}px`);
        sky.style.setProperty('--dust-shift', `${depth * 68}px`);
        sky.style.setProperty('--scene-progress', String(passage));
        sky.style.setProperty('--orbit-turn', `${depth * 16}deg`);
        sky.style.setProperty('--satellite-x', `${50 + 50 * Math.cos(orbitAngle)}%`);
        sky.style.setProperty('--satellite-y', `${50 + 50 * Math.sin(orbitAngle)}%`);
      }
      readingProgress.current?.style.setProperty('--reading-progress', progress);
      progressRing.current?.setAttribute('stroke-dashoffset', String(100 * (1 - progress)));
      const traceEnd = viewportHeight * .58 - timelineTop;
      const firstCenter = markerOffsets[0] ?? 0;
      const lastCenter = markerOffsets.at(-1) ?? firstCenter;
      const traceLength = lastCenter - firstCenter;
      const flightProgress = traceLength > 0 ? clampProgress((traceEnd - firstCenter) / traceLength) : 0;
      timelineElement.style.setProperty('--timeline-progress', flightProgress);
      timelineElement.style.setProperty('--timeline-tip', `${firstCenter + traceLength * flightProgress}px`);
      timelineElement.toggleAttribute('data-in-flight', flightProgress > 0 && flightProgress < 1 && !motion.matches);
      const reached = markerOffsets.findLastIndex((offset) => traceEnd >= offset);
      if (reached !== lastReached) {
        timelineElement.dataset.craft = flightCraft[Math.max(0, reached)] ?? flightCraft[0];
        markers.forEach((marker, index) => {
          marker.toggleAttribute('data-reached', index <= reached);
          marker.toggleAttribute('data-current', index === reached);
        });
        lastReached = reached;
      }
    };
    const scheduleUpdate = () => { if (!frame) frame = window.requestAnimationFrame(updateScroll); };
    const scheduleMeasurement = () => { needsMeasurement = true; scheduleUpdate(); };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleMeasurement);
    observer?.observe(document.body);
    markers.forEach((marker) => observer?.observe(marker.parentElement));
    updateScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleMeasurement);
    motion.addEventListener('change', scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleMeasurement);
      motion.removeEventListener('change', scheduleUpdate);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    const setTimer = () => {
      window.clearInterval(timer);
      if (!motion.matches && !siteLoading && activeSection === 'home') timer = window.setInterval(() => {
        if (!document.hidden) setActiveRole((current) => (current + 1) % roles.length);
      }, 4800);
    };
    setTimer();
    motion.addEventListener('change', setTimer);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener('change', setTimer);
    };
  }, [activeSection, siteLoading]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => {
      if (event.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
    };
    const onPointer = (event) => { if (!nav.current?.contains(event.target)) setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const matchingProjects = projectFilter === 'All' ? projects : projects.filter((project) => project.type === projectFilter);
  const featuredTitles = ['Natural Language Translation Engine', 'Urban Security System', 'Weapon Recognition System'];
  const orderedMissions = [...matchingProjects].sort((a,b) => {
    const rank = project => featuredTitles.includes(project.title) ? featuredTitles.indexOf(project.title) : featuredTitles.length + projects.indexOf(project);
    return rank(a) - rank(b);
  });
  const featuredProjects = orderedMissions.slice(0, 3);
  const additionalProjects = orderedMissions.slice(3);
  const visibleMissions = [...featuredProjects, ...(projectsExpanded ? additionalProjects : [])];
  const visibleProjectCount = featuredProjects.length + (projectsExpanded ? additionalProjects.length : 0);
  const matchingProjectCount = featuredProjects.length + additionalProjects.length;
  const closeMenu = () => setMenuOpen(false);

  return <>
    <div className="universe-background" aria-hidden="true"><InteriorAtmosphere active={!siteLoading || heroEntering} /><LivingStarfield journey={spaceJourney} /></div>
    <a className="skip-link" href="#main-content">Skip to content</a>
    {siteLoading && <LaunchSequence sharedJourney={spaceJourney} returnFocusRef={launchOpener} onReveal={() => setHeroEntering(true)} onComplete={() => { setHeroEntering(true); setSiteLoading(false); }} />}
    <JourneyTransition sharedJourney={spaceJourney} />
    <header data-launch-hidden={siteLoading && !heroEntering || undefined} className={`site-header${headerScrolled ? ' is-scrolled' : ''}${activeSection === 'home' ? ' is-home-active' : ''}`}>
      <nav ref={nav} className="nav shell" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Atharva — home" onClick={closeMenu}><span>atharva</span><b>.</b></a>
        <button ref={menuButton} type="button" className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((open) => !open)}><Icon>{menuOpen ? '×' : '☰'}</Icon></button>
        <div id="main-navigation" className={`nav-links ${menuOpen ? 'open' : ''}`} inert={mobileNavigation && !menuOpen} aria-hidden={mobileNavigation && !menuOpen ? true : undefined}>
          {[
            ['Home', 'home'], ['About', 'about'], ['Projects', 'projects'], ['Contact', 'contact']
          ].map(([label, id]) => <a href={`#${id}`} key={id} aria-current={activeSection === id ? 'location' : undefined} onClick={closeMenu}>{label}</a>)}
        </div>
      </nav>
      <div ref={readingProgress} className="reading-progress" aria-hidden="true"><span className="progress-embers" /></div>
    </header>

    <main id="main-content" tabIndex={-1} data-launch-state={siteLoading ? heroEntering ? 'arriving' : 'waiting' : 'ready'}>
      <section className="hero" id="home" aria-label="Introduction" data-ready={!siteLoading || heroEntering || undefined} data-entry={siteLoading ? (heroEntering ? 'revealing' : 'waiting') : (heroEntering ? 'arrived' : undefined)}>
        <div className="hero-portrait" aria-hidden="true" />
        <CosmicSky scene="home" />
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="hero-greeting"><span className="mission-spark" aria-hidden="true" />Hi, I&apos;m Atharva.</p>
            <TypedRole activeRole={activeRole} ready={!siteLoading || heroEntering} />
            <p className="hero-text">I&apos;m a software engineer at Endava and a national hackathon winner. I build full-stack applications and AI systems that turn complex problems into practical software.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects"><span className="button-label">Explore my work</span><Icon>↗</Icon></a>
              <a className="button button-ghost" href="#contact">Let&apos;s connect</a>
            </div>
            <nav className="hero-socials" aria-label="Social links">
              <a href="https://www.linkedin.com/in/atharva-lokhande10" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 8.6H2.3V21h2.9V8.6ZM3.75 2.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM21.7 13.9c0-3.7-2-5.4-4.6-5.4a4 4 0 0 0-3.6 2v-1.9h-2.9V21h2.9v-6.1c0-1.6.3-3.2 2.3-3.2s2 1.9 2 3.3V21h2.9l1-7.1Z"/></svg>
              </a>
              <a href="https://www.instagram.com/atharva__lokhande/" target="_blank" rel="noreferrer" aria-label="Instagram">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="social-icon-fill" cx="17.5" cy="6.5" r="1"/></svg>
              </a>
              <a href="mailto:atharva10103@gmail.com" aria-label="Email Atharva">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>
              </a>
              <button type="button" className="launch-replay" onClick={(event) => { launchOpener.current=event.currentTarget; setHeroEntering(false); setSiteLoading(true); navigatePortfolio('launch'); }}>Back to space</button>
            </nav>
          </div>
        </div>
        <a className="hero-explore-cue" href="#about"><span>Scroll to explore</span><span aria-hidden="true">↓</span></a>
      </section>

      <section className="section about-section dark-section" id="about">
        <CosmicSky scene="about" />
        <FilmChapter index={1} label="Origins" title="The human behind the systems." target="about-content" />
        <div className="shell" id="about-content" tabIndex={-1}>
          <SectionHeading eyebrow="01 / origins" title="More than just code" text="A practical builder with an AI-first mindset and a love for thoughtful experiences." current={activeSection === 'about'} />
          <div className="about-grid">
            <Reveal className="about-photo">
              <div className="about-photo-frame"><img src="/images/Me_in_Car.png" alt="Atharva Lokhande sitting in a car" width={691} height={1536} loading="lazy" decoding="async" /></div>
              <div className="photo-caption"><span>Atharva Lokhande</span><b>Computer Engineer</b></div>
            </Reveal>
            <Reveal className="about-copy" delay={100}>
              <p className="lead">I&apos;m Atharva, an AI/ML engineer and software developer passionate about turning complex ideas into useful, human-centred systems.</p>
              <p>My work spans computer vision, deep learning, natural language processing and modern full-stack development. From RAG pipelines and enterprise APIs to real-time YOLO systems, I enjoy taking a problem from its first sketch to a reliable product.</p>
              <p>I care about clean architecture, sharp interfaces and the small details that make technology feel effortless. When I&apos;m away from a terminal, I&apos;m usually exploring visual storytelling or a new way to learn.</p>
              <div className="fact-grid">
                <div><span>Education</span><b>B.Tech Computer Science and Engineering (AI/ML)</b><small>MIT Academy of Engineering</small></div>
                <div><span>Current role</span><b>Software Developer</b><small>Endava</small></div>
                <div><span>Project Delivery</span><b>4+ Projects Delivered</b><small>AI/ML • Full-Stack • Industry</small></div>
                <div><span>Focus</span><b>AI + Product</b><small>Systems that matter</small></div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section dark-section" id="experience">
        <CosmicSky scene="experience" />
        <FilmChapter index={2} label="Experience" title="Every mission leaves a mark." target="experience-content" />
        <div className="shell" id="experience-content" tabIndex={-1}>
          <SectionHeading eyebrow="02 / flight log" title="Built through experience" text="The teams, challenges and discoveries that shaped my trajectory." light current={activeSection === 'experience'} />
          <div ref={timeline} className="timeline" data-craft={flightCraft[0]}>
            <div className="timeline-flight" aria-hidden="true">
              <span className="timeline-craft"><span className="timeline-thruster" /></span>
            </div>
            {experiences.map((item, index) => <Reveal className="timeline-item" delay={(index % 2) * 60} key={item.date + item.company}>
            <div className="timeline-marker" data-planet={organizationPlanets[item.company]} aria-hidden="true">
              <span className="company-planet-orbit" />
              <span className="company-planet-surface" />
              <span className="timeline-mark-logo" data-logo={item.logo} style={{ '--company-logo': `url("${item.logo}")` }} />
            </div>
            <div className="timeline-date"><span>{item.date}</span>{item.logo && (item.companyUrl ? <a className="timeline-company-link" href={item.companyUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${item.company} official website`}><img className="timeline-company-logo" src={item.logo} alt={`${item.company} logo`} loading="lazy" decoding="async" /></a> : <img className="timeline-company-logo" src={item.logo} alt={`${item.company} logo`} loading="lazy" decoding="async" />)}</div>
            <div className="timeline-content"><h3>{item.role}</h3><h4>{item.company} <span>· {item.location}</span></h4><p>{item.detail}</p></div>
          </Reveal>)}</div>
        </div>
      </section>

      <section className="section skills-section dark-section constellation-section" id="skills">
        <CosmicSky scene="skills" />
        <FilmChapter index={3} label="Connections" title="Intelligence is a network." target="skills-content" />
        <div className="shell" id="skills-content" tabIndex={-1}>
          <SectionHeading eyebrow="03 / connected capabilities" title="Skills, connected" text="The tools I use, and how they work together. Select a skill to explore." light current={activeSection === 'skills'} />
          <Reveal className="skills-reveal">
            <SkillConstellation skills={skills} projects={projects} onPreview={setHoveredTechnologies}
              onHighlight={setSelectedTechnologies} onProjectSelect={setSelectedDetail}
              onViewProjects={() => { setProjectFilter('All'); setProjectsExpanded(true); }} />
          </Reveal>
          {selectedTechnologies && <div className="skill-project-actions">
            <a href="#projects" onClick={() => {
              setProjectFilter('All');
              setProjectsExpanded(true);
            }}>See highlighted projects <Icon>↓</Icon></a>
            <button type="button" onClick={() => { setSelectedTechnologies(null); setHoveredTechnologies(null); }}>Clear highlight</button>
          </div>}
        </div>
      </section>

      <section className={`section project-section dark-section mission-archive${highlightedTechnologies ? ' has-skill-highlight' : ''}`} id="projects">
        <CosmicSky scene="projects" />
        <FilmChapter index={4} label="Selected work" title="Ideas become real." target="projects-content" />
        <div className="shell" id="projects-content" tabIndex={-1}>
          <SectionHeading eyebrow="04 / selected work" title="Projects" text="Three builds worth exploring. Real problems, thoughtful engineering." current={activeSection === 'projects'} />
          <div className="filter-row" role="group" aria-label="Filter projects">
            {['All', 'Academic', 'Industry', 'Hackathon', 'Personal', 'Engineering'].map((filter) => <button type="button" aria-pressed={projectFilter === filter} className={projectFilter === filter ? 'active' : ''} key={filter} onClick={() => { setProjectFilter(filter); setProjectsExpanded(false); }}>{filter}</button>)}
          </div>
          <ContentTransition changeKey={`${projectFilter}:${projectsExpanded}`} className="project-filter-transition">
          <div className="project-results">
            {visibleMissions.length > 0 && <div id="more-projects" className="project-grid mission-grid" data-count={visibleMissions.length}>
              {visibleMissions.map((project,index) => <MissionCard key={project.title} project={project} highlightedTechnologies={highlightedTechnologies} index={index} onSelect={setSelectedDetail} />)}
            </div>}
          </div>
          </ContentTransition>
          {(additionalProjects.length > 0 || projectFilter !== 'All' || selectedTechnologies) && <div className="certificate-controls project-controls">
            <p role="status">Showing {visibleProjectCount} of {matchingProjectCount} projects</p>
            {additionalProjects.length > 0 && <button type="button" className="button certificate-toggle" aria-expanded={projectsExpanded} aria-controls="more-projects" onClick={() => setProjectsExpanded((expanded) => !expanded)}>
              {projectsExpanded ? 'View less' : `View more (${additionalProjects.length})`}<Icon>↓</Icon>
            </button>}
          </div>}
        </div>
      </section>

      <section className="section achievement-section dark-section" id="achievements">
        <CosmicSky scene="achievements" />
        <FilmChapter index={5} label="Milestones" title="Built together. Remembered here." target="achievements-content" />
        <div className="shell" id="achievements-content" tabIndex={-1}>
          <SectionHeading eyebrow="05 / milestones" title="Ideas that made an impact" text="The moments that remind me to keep building boldly." light current={activeSection === 'achievements'} />
          <div className="achievement-grid">{achievements.map((item, index) => <Reveal className={`achievement-card ${item.featured ? 'achievement-featured' : 'achievement-secondary'}${item.video ? ' achievement-card-action' : ''}`} delay={Math.min(index,2) * 65} key={item.title}>
            <div className={`achievement-image ${item.logo ? `is-logo is-logo-${item.logo}` : ''}`}><img src={item.image} alt={item.logo ? item.logo === 'endava' ? 'Endava' : 'E-Cell MITAOE' : item.title + ' — team photograph'} loading="lazy" decoding="async" />{item.logo === 'endava' && <span className="insync-art-rank" aria-hidden="true">Top <b>10</b></span>}<span className="milestone-distinction">{item.distinction}</span></div>
            <div className="achievement-info"><span className="milestone-kicker">{item.kicker}</span><h3>{item.title}</h3><p>{item.text}</p>{item.video && <button type="button" className="achievement-video-link" aria-label={`Watch video: ${item.title}`} onClick={() => setSelectedDetail({ title: item.title, video: item.video, label: 'Achievement video' })}>Watch video <span aria-hidden="true">▶</span></button>}
              <div className="achievement-meta">
                <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M4 9h16"/></svg>{item.date}</span>
                <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>{item.location}</span>
              </div>
            </div>
          </Reveal>)}</div>
        </div>
      </section>

      <section className="section certificate-section dark-section" id="certifications">
        <CosmicSky scene="certifications" />
        <FilmChapter index={6} label="Discovery" title="Stay curious." target="certifications-content" />
        <div className="shell" id="certifications-content" tabIndex={-1}>
          <SectionHeading eyebrow="06 / knowledge archive" title="Always in progress" text="Certifications and practice keep the fundamentals sharp." current={activeSection === 'certifications'} />
          <CertificateGallery onSelect={setSelectedDetail} />
        </div>
      </section>

      <section className="section contact-section" id="contact">
        <CosmicSky scene="contact" />
        <FilmChapter index={7} label="Open channel" title="The next chapter is unwritten." target="contact-content" />
        <div className="shell" id="contact-content" tabIndex={-1}>
          <SectionHeading eyebrow="07 / open channel" title="Have a problem worth solving?" text="I’m always open to thoughtful collaborations, ambitious products and conversations about AI." light current={activeSection === 'contact'} />
          <div className="contact-grid">
          <Reveal className="contact-details">
            <div className="contact-links">
              <a href="mailto:atharva10103@gmail.com"><span><Icon>✉</Icon></span><div><small>Email me</small><b>atharva10103@gmail.com</b></div><Icon>↗</Icon></a>
              <a href="#life" onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); window.dispatchEvent(new Event('atharva:visit-life')); navigatePortfolio('life'); } }}><span><Icon>✧</Icon></span><div><small>A little beyond the code</small><b>Visit me beyond the tech</b></div><Icon>↗</Icon></a>
              <a href="https://www.linkedin.com/in/atharva-lokhande10" target="_blank" rel="noreferrer"><span><Icon>in</Icon></span><div><small>Find me on</small><b>LinkedIn / atharva-lokhande10</b></div><Icon>↗</Icon></a>
              <a href="https://www.instagram.com/atharva__lokhande/" target="_blank" rel="noopener noreferrer">
                <span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg></span>
                <div><small>Find me on</small><b>Instagram / atharva__lokhande</b></div><Icon>↗</Icon>
              </a>
            </div>
            <RotatingContactQuote />
          </Reveal>
          <Reveal className="contact-form-wrap" delay={100}><ContactForm /></Reveal>
          </div>
        </div>
      </section>
    </main>

    <footer className="site-footer"><div className="shell footer-inner">
      <a className="brand" href="#home" aria-label="Atharva — back to top"><span>atharva</span><b>.</b></a>
      <p>Building intelligent things with care.</p><span className="footer-year-desktop">© {new Date().getFullYear()} Atharva Lokhande</span><span className="footer-year-mobile">© {new Date().getFullYear()} Atharva Lokhande</span>
    </div></footer>
    <RocketReturn progressRing={progressRing} visible={showTop} atEnd={atPageEnd} />
    {selectedDetail && <DetailDialog item={selectedDetail} onClose={() => setSelectedDetail(null)} />}
  </>;
}

const LifePortfolio = lazy(() => import('./life/LifePortfolio'));
function PortfolioRoot(){
 const [personal,setPersonal]=useState(()=>portfolioPage()==='life');
 const [preparingLife,setPreparingLife]=useState(false);
 const [visitingLife,setVisitingLife]=useState(false);
 const wasVisitingLife=useRef(false);
 useEffect(()=>{
  if(wasVisitingLife.current&&!visitingLife&&personal)document.querySelector('.life-main')?.focus({preventScroll:true});
  wasVisitingLife.current=visitingLife;
 },[visitingLife,personal]);
 useEffect(()=>{
  const prepare=()=>setPreparingLife(true);
  const visit=()=>{setVisitingLife(true);setPersonal(true);setPreparingLife(false);};
  const sync=()=>{const life=portfolioPage()==='life';setPersonal(life);setPreparingLife(false);if(!life)setVisitingLife(false);};
  window.addEventListener('atharva:visit-life',visit);
  window.addEventListener('atharva:prepare-life',prepare);window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);window.addEventListener(PORTFOLIO_ROUTE_EVENT,sync);
  return()=>{window.removeEventListener('atharva:visit-life',visit);window.removeEventListener('atharva:prepare-life',prepare);window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync);window.removeEventListener(PORTFOLIO_ROUTE_EVENT,sync);};
 },[]);
 return <>
  {(!personal||preparingLife)&&<App/>}
  {(personal||preparingLife)&&<div inert={preparingLife||visitingLife||undefined} aria-hidden={preparingLife||visitingLife||undefined} style={preparingLife?{position:'fixed',inset:0,zIndex:90,overflow:'hidden'}:undefined}>
   <Suspense fallback={null}><LifePortfolio pendingLaunch={preparingLife}/></Suspense>
  </div>}
  {visitingLife&&<LifeVisitLoader onComplete={()=>setVisitingLife(false)}/>}
 </>;
}
initializePortfolioRoutes();
createRoot(document.getElementById('root')).render(<StrictMode><PortfolioRoot /></StrictMode>);
