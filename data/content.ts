export const person = {
  name: "Anupam Kishore P R",
  role: "Software Developer, Backend & AI",
  email: "anupamkishore01@gmail.com",
  github: "https://github.com/anupamkishore01-del",
  linkedin: "https://linkedin.com/in/anupam-kishore-baaa9b30b",
  intro: "I build backend systems and AI applications.",
  bio: "I’m Anupam Kishore P R, a computer science student in Dindigul, Tamil Nadu. I like working on the parts of software people rarely see, from SQL pipelines to the tools that connect AI models with everyday tasks.",
  education: "B.E. Computer Science and Engineering",
  college: "PSNA College of Engineering and Technology, Dindigul",
  dates: "2024 – 2028 (expected)",
  learning: "FastAPI, Docker, LangChain and Hugging Face",
};
export const projects = [
  {
    slug: "olist-intelligence",
    title: "Olist Intelligence",
    category: "Data analytics",
    short: "How does late delivery affect reviews?",
    stack: ["PostgreSQL", "Supabase", "Next.js", "Recharts", "Power BI"],
    repo: person.github + "/olist-intelligence",
    problem:
      "How do customers rate late deliveries compared with orders that arrive on time?",
    approach:
      "I used the public Olist dataset of 99,441 orders to explore delivery and retention. I grouped orders by delivery timing and compared their average review scores.",
    result:
      "Late orders averaged 2.26, compared with 4.28 for on-time orders. That’s a 2.02-point gap in this dataset.",
  },
  {
    slug: "meesho-pipeline",
    title: "Meesho Reseller Growth & Alert Pipeline",
    category: "Data engineering",
    short: "A four-stage pipeline for reseller growth and alerts.",
    stack: ["SQL", "Python"],
    repo: person.github + "/meesho-pipeline",
    problem:
      "How can a pipeline track reseller growth and test alert behavior without relying on real customer data?",
    approach:
      "I built four processing stages in SQL and Python using synthetic data for 24 resellers and 900 orders.",
    result:
      "The pipeline includes seven Given-When-Then tests to describe the expected behavior.",
  },
  {
    slug: "resume-analyzer-ai",
    title: "Resume Analyzer AI",
    category: "AI application",
    short: "AI-assisted résumé analysis.",
    stack: [],
    repo: "",
    problem: "Reviewing a résumé with the help of AI.",
    approach: "I built an application for AI-assisted résumé analysis.",
    result: "",
  },
  {
    slug: "careerops-mcp",
    title: "CareerOps MCP",
    category: "Developer tools",
    short: "An MCP server for internship referrals.",
    stack: ["MCP"],
    repo: "",
    problem: "Connecting internship-referral tasks to an AI tool workflow.",
    approach:
      "I built a Model Context Protocol server for internship-referral workflows.",
    result: "",
  },
  {
    slug: "ai-study-assistant",
    title: "AI Study Assistant",
    category: "Mobile development",
    short: "Study help on Android.",
    stack: ["Android"],
    repo: "",
    problem: "Getting AI study help on a phone.",
    approach: "I built an Android application for AI-assisted studying.",
    result: "",
  },
];
