/* All site content lives here. */
/* global __ASSETS__ */
export const assets = __ASSETS__;

export const links = {
  email: 'pranshubharti942@gmail.com',
  phone: '+919510211375',
  phoneLabel: '+91 95102 11375',
  linkedin: 'https://www.linkedin.com/in/pranshu-jha-81b113371/',
  github: 'https://github.com/Pranshu-Bharti-21',
};

export const nav = [
  ['home', 'Home'], ['about', 'About'], ['stack', 'Stack'], ['projects', 'Projects'],
  ['finance', 'Finance'], ['certifications', 'Certifications'], ['contact', 'Contact'],
];

export const heroLabels = ['Python', 'React.js', 'FastAPI', 'Artificial Intelligence', 'Cybersecurity', 'Financial Technology'];

export const summary = 'Computer Science undergraduate with hands-on experience building Python applications, full-stack web platforms, and AI/ML pipelines. Proficient in Python, JavaScript, React.js, Node.js, REST APIs, and software engineering principles, with additional practical exposure to cybersecurity tools and automation. Seeking Software Engineer, Backend Developer, or Full-Stack Developer roles.';

export const skills = [
  ['Languages', 'code', ['Python', 'JavaScript', 'SQL', 'Bash']],
  ['Frontend', 'layout', ['React.js', 'HTML', 'CSS', 'Tailwind CSS']],
  ['Backend', 'server', ['FastAPI', 'Flask', 'Node.js', 'Express.js', 'REST APIs']],
  ['Core Computer Science', 'cpu', ['OOP', 'Data Structures & Algorithms', 'DBMS', 'Operating Systems', 'Computer Networks']],
  ['AI/ML & Data', 'brain', ['Scikit-learn', 'Pandas', 'NumPy', 'Feature Engineering', 'Classification', 'Regression']],
  ['Cybersecurity', 'shield', ['VAPT', 'Web Application Security', 'OWASP Top 10', 'OSINT', 'Cryptography', 'Network Security']],
  ['Security Tools', 'tool', ['Burp Suite Pro', 'Metasploit', 'Nmap', 'OWASP ZAP', 'Wireshark', 'Splunk', 'Microsoft Sentinel']],
  ['Cloud & DevOps', 'cloud', ['AWS EC2', 'S3', 'IAM', 'Lambda', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Windows Server']],
  ['Databases & Dev Tools', 'database', ['MongoDB', 'SQLite', 'Git', 'GitHub', 'Postman', 'Active Directory']],
];

export const projects = [
  {
    id: 'arka',
    name: 'ARKA — Automated Risk and Claims',
    description: 'An AI-powered parametric insurance platform designed to assess risks for gig-economy delivery partners.',
    tech: ['Python', 'FastAPI', 'React.js', 'Scikit-learn', 'Supabase'],
    features: [
      'Integrated Weather, AQI and Traffic APIs with FastAPI and Supabase for automated data collection.',
      'Implemented ML-based income prediction and risk assessment using Scikit-learn and REST APIs.',
    ],
    repo: '', // paste the repository URL here
  },
  {
    id: 'astra',
    name: 'AstraAgent — LLM-Powered Agentic AI System',
    description: 'An AI-powered autonomous agent implementing the ReAct (Reasoning and Acting) framework for multi-step task execution.',
    tech: ['Python', 'FastAPI', 'React.js', 'Groq LLM', 'SQLite', 'REST APIs'],
    features: [
      'Modular FastAPI backend integrating LLM-based reasoning.',
      'Tools for web search, SQL querying, mathematical computation and Python code execution.',
      'JWT-based authentication.',
      'SQLite-backed trajectory logging.',
      'React.js frontend for interactive agent execution and monitoring.',
    ],
    repo: '', // paste the repository URL here
  },
];

export const certificates = [
  {
    id: 'aws', file: 'certificate-aws',
    title: 'AWS Academy Graduate — AWS Academy Cloud Foundations',
    issuer: 'AWS Academy',
    badge: 'https://www.credly.com/go/zcmNJVgi', // as printed on the certificate
    details: [['Course hours', '20 hours'], ['Issued', '31 August 2025']],
  },
  {
    id: 'nptel', file: 'certificate-nptel',
    title: 'NPTEL Online Certification — Introduction to Internet of Things',
    issuer: 'IIT Kharagpur',
    details: [['Score', '73%'], ['Session', 'July–October 2026'], ['Duration', '12 weeks'], ['Recommended credits', '4']],
  },
];
