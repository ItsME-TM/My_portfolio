// All the words on the site live here.
import tmdent from "./assets/tmdent.webp";
import tmchat from "./assets/tmchat.webp";
import beats from "./assets/beats-music.webp";
import tasklet from "./assets/tasklet.webp";

const gh = "https://github.com/ItsME-TM/";

export const roles = ["real-time web systems", "full-stack products", "APIs in Go and NestJS", "automated pipelines"];

export const jobs = [
  {
    when: "Dec 2025 to Mar 2026", title: "Software Engineering Intern", place: "Lead Innovationz, Horana",
    points: [
      "Built Gamage Latex, a full rubber management system, in Go and React.",
      "Moved myParcel from the Google Maps API to OpenStreetMap to cut running costs.",
      "Added scheduled and manual database backups to the LI Board system.",
    ],
  },
  {
    when: "Oct to Dec 2025", title: "Freelance Developer", place: "HR management system",
    points: ["Built a React and Node.js system that keeps employee records in one place.", "Automated payroll and leave."],
  },
  {
    when: "Mar to Sep 2025", title: "Software Engineering Intern", place: "Sri Lanka Telecom, Colombo",
    points: [
      "Led the move of a PHP workflow to React, Redux and NestJS with role-based access.",
      "Made ticket assignments instant with Socket.io.",
      "Secured sign-in with Azure AD single sign-on.",
    ],
  },
];

export const featured = [
  {
    name: "TMdent", image: tmdent, code: gh + "tmdent", live: "https://tmdent.vercel.app",
    text: "Dental appointments with patient and admin dashboards, email confirmations and an AI voice assistant.",
    tech: ["Next.js", "PostgreSQL", "Prisma", "Clerk", "Vapi"],
  },
  {
    name: "TMchat", image: tmchat, code: gh + "TMchat", live: "https://chat-with-me-latest.onrender.com",
    text: "Real-time chat with online status, JWT sign-in, profile photos, and bot protection from Arcjet.",
    tech: ["React", "Node.js", "MongoDB", "Socket.io"],
  },
  {
    name: "Beats Music", image: beats, code: gh + "beats-music", live: "https://beats-music-nu.vercel.app",
    text: "Music streaming with a lyric-aware player, curated playlists and Firebase sign-in.",
    tech: ["Next.js", "TypeScript", "Firebase"],
  },
  {
    name: "Tasklet", image: tasklet, code: gh + "Tasklet",
    text: "A phone app for shopping lists, task countdowns and quick idea notes.",
    tech: ["React Native", "Expo"],
  },
];

export const more = [
  { name: "Gamage Latex ERP", text: "Automates latex intake, billing and monthly settlements that used to be kept by hand.", tech: "Go (Gin), PostgreSQL, Cloudflare R2, React" },
  { name: "Rove", text: "A dating app with onboarding, mutual matches, live messages and online presence.", tech: "ASP.NET Core, Angular, SignalR, SQL Server" },
  { name: "Ameliorate", text: "My open source contribution: a script that removes orphaned records, run weekly by a GitHub Action.", tech: "TypeScript, Prisma, GitHub Actions", code: "https://github.com/amelioro/ameliorate", live: "https://ameliorate.app" },
  { name: "Task Manager API", text: "Role-based access, JWT sign-in and validated data.", tech: "NestJS, TypeORM, PostgreSQL", code: gh + "task-manager-NestJS" },
  { name: "Gesture Recognition", text: "Reads hand gestures live from a camera with a feed-forward neural network.", tech: "Python, MediaPipe", code: gh + "computer_vision_gesture_recognition" },
  { name: "Face Detection", text: "Tells real faces from fake ones with a custom CNN and a fine-tuned VGG16.", tech: "Deep learning, computer vision", code: gh + "Real-Fake-Face-Detection" },
];

export const skills = [
  ["Languages", "TypeScript, JavaScript, Go, Python, Java, C++"],
  ["Backend", "Node.js, NestJS, Express.js, Go (Gin), Socket.io, TypeORM, REST, GraphQL, JWT, OAuth, OpenID Connect"],
  ["Frontend", "React, Next.js, React Native (Expo), TailwindCSS, Zustand, Redux, Vite, Cypress, Playwright, ESLint, Prettier"],
  ["Databases and cloud", "PostgreSQL, MongoDB, MySQL, Cloudflare R2, Firebase, Azure AD, Vercel, AWS, Google Cloud Platform (GCP)"],
  ["DevOps and tools", "Docker, Docker Compose, Kubernetes, GitHub Actions (CI/CD), CircleCI, Travis CI, Git, Jira, Agile, Postman, Prisma, Jest"],
];

export const certificates = [
  ["Web Development", "9789c5fcd41969a85f3aa3260ebb4d08"],
  ["Python Data Structures", "390f80535f1e7f7e4e67fe157968178f"],
  ["Python to Access Web Data", "1e5896e8ddb78b6510cb25724b93e943"],
  ["Google IT Support", "27f57b505a34c69950119f9d5c3e4064"],
].map(([name, id]) => [name, "https://coursera.org/share/" + id]);
