// Initial seed & fallback portfolio catalogue for K.A. Sadeep Rashmika (RUSL).
// When the backend is running, live edits are persisted in server/db.json.

export const PROFILE = {
  brandMark: "SR",
  firstName: "Sadeep",
  lastName: "Rashmika",
  fullName: "K.A. Sadeep Rashmika",
  role: "BICT (Hons) Undergraduate & Full-Stack / IoT Developer",
  intro:
    "Passionate about building practical, user-friendly applications through full-stack web development, bilingual POS systems, and smart ESP32 & image-processing IoT solutions.",
  email: "sadeeprashmika252@gmail.com",
  linkedinUrl: "https://www.linkedin.com/in/sadeep-rashmika-88a511234",
  githubUrl: "https://github.com/SadeepRashmika",
  location: "Matara / Mihintale, Sri Lanka",
  avatar: "/images/real/sadeep-avatar.jpg",
  aboutPhoto: "/images/real/sadeep-portrait.jpg",
  cvUrl: "/Sadeep-Rashmika-CV.pdf",
  about: {
    headline: "Driven by curiosity, problem-solving, and practical technology.",
    paragraphs: [
      "I’m Sadeep Rashmika, a Bachelor of Information Communication Technology Honors (BICT Hons) undergraduate at the Faculty of Technology, Rajarata University of Sri Lanka, aspiring to build impactful software and IoT engineering solutions.",
      "I enjoy turning real-world challenges into reliable digital products—from full-stack web applications using PHP, MySQL, JavaScript, React, and Bootstrap to bilingual Point of Sale platforms and zero-internet Wi-Fi file transfer utilities.",
      "Alongside web engineering, I actively build IoT hardware and computer vision prototypes using ESP32, Arduino, sensors, and Python—including an automated Smart Pet Feeder telemetry system and an AI-Enhanced Smart Traffic Light Control System with ambulance detection.",
    ],
    meta: [
      {
        icon: "education",
        label: "EDUCATION",
        value: "BICT (Hons) in Information Communication Technology",
      },
      {
        icon: "university",
        label: "UNIVERSITY",
        value: "Rajarata University of Sri Lanka",
      },
      {
        icon: "interests",
        label: "INTERESTS",
        value: "Full-Stack Web, POS Systems, IoT (ESP32) & Image Processing",
      },
      {
        icon: "location",
        label: "LOCATION",
        value: "Matara / Mihintale, Sri Lanka",
      },
    ],
  },
};

export const SKILL_CATEGORIES = [
  {
    id: "languages",
    title: "Programming Languages",
    description:
      "Core languages for web engineering, embedded logic, and problem solving.",
    items: ["PHP", "JavaScript", "Python", "SQL", "C / C++"],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    description:
      "Building responsive, clean, bilingual, and accessible user interfaces.",
    items: ["HTML5", "CSS3", "Bootstrap", "React.js", "Tailwind CSS"],
  },
  {
    id: "backend",
    title: "Backend & Databases",
    description:
      "Server-side logic, relational data modeling, authentication, and CRUD APIs.",
    items: ["PHP", "MySQL", "Node.js", "REST APIs", "Database Design"],
  },
  {
    id: "iot",
    title: "IoT & Embedded Systems",
    description:
      "Connecting microcontrollers and physical sensors with real-time web dashboards.",
    items: ["ESP32", "Arduino", "IR & LDR Sensors", "Servo GPIO", "Email Alerts"],
  },
  {
    id: "ai",
    title: "Image Processing & Cloud AI",
    description:
      "Exploring real-time detection pipelines and cloud-trained visual models.",
    items: ["Image Processing", "Azure Custom Vision", "Computer Vision", "Object Detection"],
  },
  {
    id: "tools",
    title: "Tools & Methodologies",
    description:
      "Collaborative development workflows, security practices, and agile delivery.",
    items: ["Git", "GitHub", "VS Code", "Agile & Scrum", "DPAPI SecureStorage"],
  },
];

export const PROJECTS = [
  {
    id: "smart-pos",
    category: "Full-Stack Web Application",
    status: "Completed",
    title: "SmartPOS — Bilingual Point of Sale System",
    summary:
      "A modern bilingual Point of Sale (POS) and shop management system supporting instant English & Sinhala switching, Dark/Light themes, inventory tracking, and fast retail checkout workflows.",
    stack: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3", "Bootstrap"],
    images: ["/images/real/project-smartpos.jpg"],
    highlights: [
      "Instant EN / සිංහල language toggle across authentication, dashboard, and billing screens.",
      "Clean Dark & Light mode UI with daily revenue and stock summary cards.",
      "Relational MySQL product inventory, user role, and invoice management.",
    ],
    role: "Full-Stack Developer",
    year: "2026",
    githubUrl: "",
    demoUrl: "",
  },
  {
    id: "iot-pet-feeder",
    category: "IoT & Web Telemetry",
    status: "Completed",
    title: "IoT Smart Pet Feeder & Dashboard",
    summary:
      "An ESP32-powered automated pet feeder ('Mochi') integrating IR & LDR sensors, servo dispensing, smart-skip logic, email notifications, and a real-time dark web telemetry dashboard.",
    stack: ["ESP32", "IR Sensor", "LDR Sensor", "Servo GPIO", "Web UI", "Email Alerts"],
    images: [
      "/images/real/iot-dashboard.jpg",
      "/images/real/iot-sadeep.jpg",
      "/images/real/iot-team.jpg",
      "/images/real/project-iot.jpg",
    ],
    highlights: [
      "Integrated IR sensor (GPIO 21), LDR sensor (GPIO 32), LED (GPIO 27), and Servo motor (GPIO 18).",
      "Live web monitoring of bowl level (100%), food storage, scheduled feeds, and door event logs.",
      "Automated email notifications and physical prototype demonstrated at RUSL.",
    ],
    role: "IoT & Web Developer",
    year: "2026",
    githubUrl: "",
    demoUrl: "",
  },
  {
    id: "smart-traffic-ai",
    category: "IoT & Image Processing",
    status: "Completed",
    title: "AI Smart Traffic & Ambulance Detection",
    summary:
      "Developed at Rajarata University – Faculty of Technology (ATIT), an automated traffic light control system using sensors and image processing to prioritize emergency vehicles like ambulances.",
    stack: ["Python", "Image Processing", "Sensors", "Arduino", "Automation"],
    images: [
      "/images/real/sadeep-portrait.jpg",
      "/images/real/traffic-team.jpg",
      "/images/real/traffic-model.jpg",
      "/images/real/traffic-project.jpg",
    ],
    highlights: [
      "Real-time visual detection identifying approaching ambulances to clear signal lanes automatically.",
      "Automated 4-way intersection signal timing based on sensor traffic density.",
      "Exhibited as a working physical miniature 4-way intersection model at RUSL.",
    ],
    role: "Team Member · Image Processing & IoT",
    year: "2025",
    githubUrl: "",
    demoUrl: "",
  },
  {
    id: "wifi-folder-transfer",
    category: "Desktop & LAN Utility",
    status: "Completed",
    title: "Wi-Fi Mac ↔ Windows Folder Transfer",
    summary:
      "A standalone cross-platform tool built to transfer huge folders between Mac and Windows laptops over local Wi-Fi with zero internet data, QR pairing, and access-password protection.",
    stack: ["Local Wi-Fi", "QR Pairing", "Access Password", "Dark/Light UI"],
    images: ["/images/real/project-wifi.jpg"],
    highlights: [
      "Zero internet data consumption and zero external dependencies across Mac & Windows.",
      "Built-in Access Password generator and session lock for secure transfers.",
      "One-scan QR pairing plus dual Dark and Light dashboard views.",
    ],
    role: "Creator & Developer",
    year: "2026",
    githubUrl: "",
    demoUrl: "",
  },
  {
    id: "university-lms",
    category: "Full-Stack Web Application",
    status: "Completed",
    title: "University Student LMS",
    summary:
      "A comprehensive Learning Management System designed for university students and lecturers to manage courses, study materials, class timetables, and academic progress tracking.",
    stack: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3", "Bootstrap"],
    images: ["/images/real/project-lms.jpg"],
    highlights: [
      "Modern dark-gradient landing and onboarding portal built for student engagement.",
      "Course enrollment, downloadable study materials, and timetable management.",
      "Secure login/registration with progress tracking modules.",
    ],
    role: "Full-Stack Web Developer",
    year: "2025",
    githubUrl: "",
    demoUrl: "",
  },
  {
    id: "artmart-shop",
    category: "Full-Stack Web Application",
    status: "Completed",
    title: "ArtMart Marketplace & Shop System",
    summary:
      "Academic full-stack e-commerce marketplace (ArtMart) and retail Shop Management system built with structured relational databases, product catalogues, and order workflows.",
    stack: ["PHP", "MySQL", "JavaScript", "Bootstrap", "HTML5", "CSS3"],
    images: ["/images/tech-saas.jpg"],
    highlights: [
      "Complete MySQL schema for products, orders, customers, and stock levels.",
      "Responsive storefront and admin management interfaces.",
      "Clean CRUD architecture powering reliable retail and marketplace flows.",
    ],
    role: "Full-Stack Developer",
    year: "2024",
    githubUrl: "",
    demoUrl: "",
  },
];

export const ACTIVITIES = [
  {
    id: "microsoft-champs",
    title: "Microsoft Student Champs — AI & Cloud Workshop",
    org: "Microsoft Learn Student Ambassadors — Sri Lanka",
    period: "June 2025",
    description:
      "Hands-on technical workshop on building an Image Classifier with Azure Custom Vision and securing credentials using DPAPI SecureStorage in Windows.",
    image: "/images/real/cert-microsoft.jpg",
  },
  {
    id: "agile-scrum",
    title: "Agile & Scrum Workshop 2026",
    org: "Dept. of ICT, Faculty of Technology, RUSL",
    period: "2026",
    description:
      "Interactive Agile sprint planning and Scrum team collaboration workshop organized by the Department of ICT at Rajarata University of Sri Lanka.",
    image: "/images/real/workshop-agile-main.jpg",
  },
  {
    id: "atit-exhibition",
    title: "ATIT Rajarata — Smart Traffic System Showcase",
    org: "Faculty of Technology, RUSL",
    period: "2025",
    description:
      "Presented our AI-Enhanced Smart Traffic Light Control System with Emergency Ambulance Detection alongside our engineering team.",
    image: "/images/real/sadeep-portrait.jpg",
  },
  {
    id: "iot-showcase",
    title: "IoT Mini-Project Prototype Demonstration",
    org: "Rajarata University of Sri Lanka",
    period: "2026",
    description:
      "Built and demonstrated the ESP32-powered 'Mochi' Smart Pet Feeder prototype with live sensor telemetry and automated email alerts.",
    image: "/images/real/iot-team.jpg",
  },
];

export const CERTIFICATIONS = [
  {
    id: "azure-vision",
    date: "JUNE 2025",
    type: "AI & Cloud Workshop",
    title: "Azure Custom Vision & DPAPI SecureStorage",
    issuer: "Microsoft Learn Student Ambassadors — Sri Lanka",
    description:
      "Completed an in-person technical workshop on training custom image classification models using Microsoft Azure Custom Vision and protecting sensitive application secrets on Windows using DPAPI SecureStorage.",
    skills: ["Azure Custom Vision", "Image Classification", "DPAPI SecureStorage", "Cloud AI"],
    credentialId: "MSC2025062144",
    verifyUrl: "",
    image: "/images/real/cert-microsoft.jpg",
  },
  {
    id: "python-uom",
    date: "JUNE 2025",
    type: "University Certificate",
    title: "Python for Beginners",
    issuer: "CODL, University of Moratuwa (Dept. of CSE)",
    description:
      "Covered Python fundamentals, control structures, functions, data structures, and algorithmic problem-solving conducted by the Department of Computer Science & Engineering, University of Moratuwa.",
    skills: ["Python", "Data Structures", "Algorithms", "Problem Solving"],
    credentialId: "u2DcamCMCo",
    verifyUrl: "https://open.uom.lk/verify",
    image: "/images/real/cert-python.jpg",
  },
  {
    id: "web-uom",
    date: "2025",
    type: "University Certificate",
    title: "Web Design for Beginners",
    issuer: "CODL, University of Moratuwa (Dept. of IT)",
    description:
      "Built strong foundations in semantic HTML5, responsive CSS layouts, UI hierarchy, and interactive front-end structure under the Faculty of Information Technology, University of Moratuwa.",
    skills: ["HTML5", "CSS3", "Responsive Design", "Web UI"],
    credentialId: "wevM3gUiMP",
    verifyUrl: "https://open.uom.lk/verify",
    image: "/images/real/cert-web-design.jpg",
  },
  {
    id: "agile-rusl",
    date: "2026",
    type: "Department Workshop",
    title: "Agile & Scrum Workshop 2026",
    issuer: "Dept. of ICT, Faculty of Technology, RUSL",
    description:
      "Practiced iterative software delivery, sprint planning, backlog prioritization, and collaborative Scrum team workflows through hands-on simulation exercises at Rajarata University.",
    skills: ["Agile", "Scrum", "Sprint Planning", "Team Collaboration"],
    credentialId: "RUSL-FOT-2026",
    verifyUrl: "",
    image: "/images/real/workshop-agile.jpg",
  },
  {
    id: "hr-simplilearn",
    date: "DECEMBER 2026",
    type: "Online Certification",
    title: "HR Analytics Course",
    issuer: "Simplilearn SkillUP",
    description:
      "Learned data-driven workforce metrics, KPI tracking, performance analysis, and structured reporting principles to connect technical dashboards with organizational decision-making.",
    skills: ["Analytics", "KPI Metrics", "Data Interpretation", "Reporting"],
    credentialId: "11143337",
    verifyUrl: "",
    image: "/images/real/cert-hr.jpg",
  },
];
