export const BUILDER_PROFILE = {
  name: "Abdur Rahim",
  initials: "AR",
  role: "Azure Data Engineer",
  tagline:
    "Building metadata-driven cloud lakehouses, governed Medallion pipelines, and decoupled full-stack analytics.",
  location: "Kolkata, India",
  availability: "Open to Entry-Level Data Engineer & Azure Data Engineer Roles",

  
  githubUrl: "https://github.com/abdur4code",
  repoUrl: "https://github.com/abdur4code/caresync-azure-lakehouse",
  linkedinUrl: "https://www.linkedin.com/in/abdur4code",
  email: "abdurrahim4work@gmail.com",
//   photoUrl: ".../public/abdur rahim professional profile picture.jpg",

  certification: {
    title: "Microsoft Certified: Fabric Data Engineer Associate",
    code: "DP-700",
    issued: "Dec 2026",
  },

  education: [
    {
      degree: "Master of Computer Applications (MCA)",
      institution: "Indian Institute of Technology (IIT) Patna",
      period: "2025 – 2027 (Expected)",
      score: "9.5 / 10 CGPA",
    },
    {
      degree: "Bachelor of Computer Applications (BCA)",
      institution: "Maulana Abul Kalam Azad University of Technology (MAKAUT)",
      period: "2022 – 2025",
      score: "7.29 / 10 CGPA",
    },
  ],

  skills: {
    "Cloud & Data Engineering": [
      "Azure Data Factory",
      "Azure Databricks",
      "ADLS Gen2",
      "Microsoft Fabric",
      "Unity Catalog",
      "Azure SQL Database",
      "Azure Key Vault",
      "Azure Logic Apps",
    ],
    "Languages & Processing": [
      "Python",
      "PySpark",
      "Spark SQL",
      "Delta Lake",
      "Pandas",
      "PostgreSQL",
      "Java",
    ],
    "Web & Consumption Layer": [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "Git / GitHub",
      "Vercel",
    ],
  },

  engineeringNotes: [
    {
      title: "Metadata-Driven Ingestion",
      detail:
        "Replaced hardcoded per-table pipelines with an Azure SQL watermark control table driving dynamic ADF incremental loads.",
    },
    {
      title: "HIPAA-Safe Gold Governance",
      detail:
        "Pruned direct PII (first name, last name, DOB) before web export, exposing tokenized PT-XXXX IDs governed under Unity Catalog rules.",
    },
    {
      title: "FinOps-Decoupled Serving",
      detail:
        "Pre-computes all weighted KPIs and SQL LAG() deltas into a single ~200 KB JSON contract served statically on Vercel at $0/month idle cost.",
    },
  ],
};