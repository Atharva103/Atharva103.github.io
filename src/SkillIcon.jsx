// Brand assets are vendored from Devicon; attribution is in public/icons/tech.
const brandIcons = {
  Python: 'python', Java: 'java', C: 'c', 'C++': 'cplusplus', 'C#': 'csharp',
  HTML5: 'html5', CSS3: 'css3', TypeScript: 'typescript', Angular: 'angular',
  JavaScript: 'javascript', OpenCV: 'opencv', 'Scikit-learn': 'scikitlearn',
  TensorFlow: 'tensorflow', PyTorch: 'pytorch', MySQL: 'mysql', MongoDB: 'mongodb',
  'ASP.NET Core': 'dotnetcore', Git: 'git', GitHub: 'github', 'Azure DevOps': 'azuredevops',
  AWS: 'amazonwebservices', Docker: 'docker', Linux: 'linux', Postman: 'postman', Swagger: 'swagger',
};

// Concepts use descriptive symbols, not invented company logos.
const conceptIcons = {
  'AI/ML': ['chip', '#df9b7e'],
  'Full-Stack': ['layers', '#91b0ce'],
  Cloud: ['cloud', '#87bce0'],
  MVC: ['layers', '#65549a'],
  'Artificial Intelligence': ['chip', '#65549a'],
  'Machine Learning': ['network', '#347c91'],
  'Computer Vision': ['eye', '#347c91'],
  NLP: ['message', '#65549a'],
  'Deep Learning': ['network', '#65549a'],
  YOLO: ['scan', '#347c91'],
  RAG: ['search', '#347c91'],
  LLMs: ['messages', '#65549a'],
  MCP: ['services', '#347c91'],
  'Generative AI': ['chip', '#65549a'],
  'AI Agents': ['network', '#347c91'],
  'Agentic AI': ['network', '#65549a'],
  'Entity Framework Core': ['database', '#65549a'],
  'REST APIs': ['code', '#347c91'],
  Microservices: ['services', '#347c91'],
  SpecKit: ['checklist', '#65549a'],
  'System Design': ['layers', '#347c91'],
  'Problem Solving': ['puzzle', '#b23630'],
  'Teamwork & Collaboration': ['users', '#b23630'],
  Communication: ['messages', '#b23630'],
  Leadership: ['flag', '#b23630'],
  'Critical Thinking': ['bulb', '#b23630'],
  Adaptability: ['arrows', '#b23630'],
  'Cyber Security': ['shield', '#347c91'],
  'Ethical Hacking': ['lock', '#65549a'],
};

const symbols = {
  cloud: <path d="M6.5 19a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.7 8a5.5 5.5 0 0 1-.2 11h-11Z" />,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" /><rect x="9" y="9" width="6" height="6" rx="1" /></>,
  network: <><path d="m6 6 12 6-12 6m0-12v12m0-6 12-6v12L6 12" /><circle cx="6" cy="6" r="2" /><circle cx="6" cy="12" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="18" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  message: <><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 3V6a2 2 0 0 1 2-2Z" /><path d="M7 9h10M7 13h6" /></>,
  scan: <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M2 12h20" /><circle cx="12" cy="12" r="5" /></>,
  search: <><path d="M12 3H4v18h12v-5M7 7h3M7 11h2M7 16h4" /><circle cx="16" cy="8" r="4" /><path d="m19 11 3 3" /></>,
  messages: <><path d="M3 3h13v10H8l-5 3V3Z" /><path d="M16 8h5v13l-5-3h-5v-5M6 7h7" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" /></>,
  code: <><path d="m7 7-5 5 5 5m10-10 5 5-5 5m-4-13-2 18" /></>,
  services: <><rect x="8" y="2" width="8" height="6" rx="1" /><rect x="2" y="16" width="8" height="6" rx="1" /><rect x="14" y="16" width="8" height="6" rx="1" /><path d="M12 8v4H6v4m6-4h6v4" /></>,
  checklist: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="m7 8 1 1 2-2m-3 8 1 1 2-2M13 8h4m-4 7h4" /></>,
  puzzle: <><path d="M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 1 0-6V4Z" /></>,
  users: <><circle cx="9" cy="7" r="3" /><path d="M2 21v-3a7 7 0 0 1 14 0v3M16 4a3 3 0 0 1 0 6m3 3a6 6 0 0 1 3 5v3" /></>,
  flag: <><path d="M5 22V3m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0" /></>,
  bulb: <><path d="M8 16c0-3-3-3-3-7a7 7 0 1 1 14 0c0 4-3 4-3 7M8 18h8m-7 3h6m-3-7V8m-3 3 3 3 3-3" /></>,
  arrows: <><path d="M20 9a8 8 0 0 0-14-4L3 8m0-5v5h5M4 15a8 8 0 0 0 14 4l3-3m0 5v-5h-5" /></>,
  shield: <><path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6l9-4Z" /><path d="m8 12 3 3 5-6" /></>,
  lock: <><rect x="4" y="10" width="16" height="12" rx="2" /><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3" /></>,
};

export default function SkillIcon({ name, monochrome = false }) {
  if (brandIcons[name]) {
    return <img className="skill-icon" src={`/icons/tech/${brandIcons[name]}.svg`} width="20" height="20" alt="" aria-hidden="true" decoding="async" />;
  }
  const [symbol, color] = conceptIcons[name] || ['code', '#65549a'];
  return <svg className="skill-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ color: monochrome ? 'inherit' : color }} aria-hidden="true" focusable="false">
    {symbols[symbol]}
  </svg>;
}
