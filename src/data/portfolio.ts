export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  description: string;
  stack: string[];
  diagramKind: "agents-workers" | "loss-curve" | "proof-tree" | "scale-to-zero";
  diagramLabel?: string;
  diagramCaption?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  trackLabel: string;
  backFocus: string[];
}

export interface SkillCategory {
  id: string;
  name: string;
  shortCode: string;
  skills: string[];
}

export interface SocialLinkItem {
  id: string;
  label: string;
  displayValue: string;
  href: string;
  external: boolean;
  copyValue?: string;
}

export const IDENTITY = {
  name: "Kevin Vasilescu",
  firstName: "KEVIN",
  lastName: "VASILESCU",
  roleLine: "Year 3 B.Sc. Computer Science",
  institution: "Titu Maiorescu University",
  focusAreas: ["Software Engineering", "Machine Learning", "Bioinformatics", "Full-stack Development"],
  nextStep: "M.Sc.",
  availability: "Open to internships and research",
  aboutWords:
    "Year 3 Computer Science undergraduate at Titu Maiorescu University focused on software engineering, machine learning, bioinformatics and full-stack development.",
} as const;

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    displayValue: "linkedin.com/in/kevinvasilescu",
    href: "https://linkedin.com/in/kevinvasilescu",
    external: true,
  },
  {
    id: "github",
    label: "GitHub",
    displayValue: "github.com/kevin-vasilescu",
    href: "https://github.com/kevin-vasilescu",
    external: true,
  },
  {
    id: "email",
    label: "Email",
    displayValue: "vasilescukevin@gmail.com",
    href: "mailto:vasilescukevin@gmail.com",
    external: false,
    copyValue: "vasilescukevin@gmail.com",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "async-rl-framework",
    index: "01",
    title: "Async RL Framework",
    description:
      "Asynchronous training and inference across mixed hardware.",
    stack: ["Python", "PyTorch", "Rust"],
    diagramKind: "agents-workers",
    diagramLabel: "ILLUSTRATION ONLY · NOT REAL RESULTS",
    diagramCaption:
      "Conceptual decoupled rollout agents, trajectory queue, and mixed-hardware workers.",
  },
  {
    id: "1b-dense-llm",
    index: "02",
    title: "1B Dense LLM",
    description:
      "Pretrained from scratch on 25B tokens with mixed precision on one M4 Max Mac Studio.",
    stack: ["MLX", "Python"],
    diagramKind: "loss-curve",
    diagramCaption:
      "Conceptual training loss curve illustration — not actual run telemetry.",
  },
  {
    id: "inframe",
    index: "03",
    title: "inframe",
    description: "Formally verified infrastructure-as-code.",
    stack: ["Lean 4", "Linux"],
    diagramKind: "proof-tree",
  },
  {
    id: "agent-sandboxing",
    index: "04",
    title: "Agent Sandboxing & Scale-to-Zero",
    description: "Isolated, fault-tolerant, durable agent execution.",
    stack: ["Rust", "Docker", "Linux"],
    diagramKind: "scale-to-zero",
    diagramCaption:
      "Conceptual burst isolation, state checkpointing, and scale-down to zero idle containers.",
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "languages",
    name: "Languages",
    shortCode: "LANG",
    skills: ["Python", "C++", "Rust", "Lean 4", "Julia", "JavaScript"],
  },
  {
    id: "ml",
    name: "ML",
    shortCode: "ML",
    skills: ["PyTorch", "MLX", "TensorFlow", "scikit-learn", "NumPy", "Pandas"],
  },
  {
    id: "data",
    name: "Data",
    shortCode: "DATA",
    skills: ["SQL", "SQLite", "DuckDB", "SciPy", "Plotly"],
  },
  {
    id: "frontend-design",
    name: "Frontend and design",
    shortCode: "UI",
    skills: ["Figma", "Data Viz", "HTML5", "CSS3", "Jinja"],
  },
  {
    id: "backend",
    name: "Backend",
    shortCode: "API",
    skills: ["FastAPI", "Flask", "Node.js", "Redis", "Streamlit"],
  },
  {
    id: "infra-mlops",
    name: "Infra and MLOps",
    shortCode: "INFRA",
    skills: ["Linux", "Docker", "Kubernetes", "AWS", "Git", "Jupyter"],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "datacamp-python-dev",
    title: "Python Developer Associate",
    issuer: "DataCamp",
    year: "2026",
    trackLabel: "ASSOCIATE CREDENTIAL · 2026",
    backFocus: [
      "Issuer: DataCamp",
      "Year: 2026",
      "Scope: Python software engineering, modular packages, testing, and data structures.",
    ],
  },
  {
    id: "datacamp-ai-engineer",
    title: "AI Engineer for Developers Associate",
    issuer: "DataCamp",
    year: "2026",
    trackLabel: "ASSOCIATE CREDENTIAL · 2026",
    backFocus: [
      "Issuer: DataCamp",
      "Year: 2026",
      "Scope: LLM application workflows, model integration, prompting, and evaluation pipelines.",
    ],
  },
  {
    id: "datacamp-data-scientist",
    title: "Data Scientist Associate",
    issuer: "DataCamp",
    year: "2026",
    trackLabel: "ASSOCIATE CREDENTIAL · 2026",
    backFocus: [
      "Issuer: DataCamp",
      "Year: 2026",
      "Scope: Statistical analysis, SQL querying, exploratory modeling, and supervised ML.",
    ],
  },
  {
    id: "adobe-graphic-designer",
    title: "Adobe Graphic Designer",
    issuer: "Adobe",
    year: "2025",
    trackLabel: "DESIGN CREDENTIAL · 2025",
    backFocus: [
      "Issuer: Adobe",
      "Year: 2025",
      "Scope: Visual systems, layout typography, vector production, and composition.",
    ],
  },
];

export const NAV_ITEMS = [
  { id: "about", index: "01", label: "About" },
  { id: "projects", index: "02", label: "Projects" },
  { id: "skills", index: "03", label: "Skills" },
  { id: "certifications", index: "04", label: "Certs" },
] as const;
