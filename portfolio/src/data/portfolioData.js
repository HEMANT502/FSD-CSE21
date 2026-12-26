/**
 * Centralized Portfolio Configuration
 * -----------------------------------
 * Single source of truth for personal details, navigation, about narrative,
 * skills, projects (including Tansen mood presets), education, and contact.
 *
 * Important: Only list authentic details and real URLs.
 * Empty URL strings automatically hide link buttons throughout the UI.
 */

const COLLEGE_SHORT = 'ABESEC';
const COLLEGE_FULL = 'ABES Engineering College';
const DEGREE = 'B.Tech Computer Science Engineering';
const ACADEMIC_YEAR = '2nd Year';
const LOCATION = 'India';

export const PERSONAL_INFO = {
  logoText: 'HEMANT',
  name: 'Hemant Kumar Thakur',
  title: 'Computer Science Student & Full Stack Developer',
  typingRoles: [
    'Full Stack Developer',
    'React Developer',
    'C++ Programmer',
    'Problem Solver',
  ],
  heroIntro:
    `I'm a Computer Science Engineering student at ${COLLEGE_FULL}, passionate about building modern web applications, exploring new technologies and solving real-world problems through code.`,
  collegeShort: COLLEGE_SHORT,
  college: `${COLLEGE_SHORT} (${COLLEGE_FULL})`,
  collegeFull: COLLEGE_FULL,
  degree: DEGREE,
  academicYear: ACADEMIC_YEAR,
  location: LOCATION,
  email: 'hemantkumarthakur1484@gmail.com',
  githubUrl: 'https://github.com/HEMANT502',
  githubHandle: '@HEMANT502',
  // Leave empty ("") or null to keep LinkedIn hidden until a valid URL is provided.
  linkedinUrl: '',
  avatarPath: '/avatar.png',
  // Place your PDF at public/resume.pdf. The app automatically checks availability.
  resumePath: '/resume.pdf',
  resumeFileName: 'Hemant_Kumar_Thakur_Resume.pdf',
};

export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const ABOUT_INFO = {
  heading: 'About Me',
  eyebrow: 'Get to know me',
  subtitle: 'Combining computer science fundamentals with modern full-stack engineering.',
  tabs: [
    {
      id: 'overview',
      label: 'Overview',
      fileName: 'hemant.profile.md',
      paragraphs: [
        `I'm Hemant Kumar Thakur, a second-year ${DEGREE} student at ${COLLEGE_FULL}. I'm passionate about programming, web development and building applications that solve practical problems.`,
        'I enjoy working with modern frontend technologies, exploring backend development and strengthening my programming fundamentals through C++, Data Structures and Algorithms, and Object-Oriented Programming.',
        'I believe in learning by building and continuously improving my development skills.',
      ],
    },
    {
      id: 'focus',
      label: 'Focus Areas',
      fileName: 'focus.areas.md',
      paragraphs: [
        'On the frontend, I focus on crafting responsive, accessible, and clean interfaces using HTML5, CSS3, JavaScript, and React.js.',
        'On the backend and data side, I am exploring Node.js, Express.js, GraphQL, and MongoDB to understand full-stack API architecture and data flow.',
        'Alongside web engineering, I practice problem solving with C++, Data Structures & Algorithms, Object-Oriented Programming, and Operating Systems concepts.',
      ],
    },
    {
      id: 'approach',
      label: 'Approach',
      fileName: 'build.mindset.md',
      paragraphs: [
        'I prefer starting with clear structure and readable code rather than unnecessary complexity, keeping components modular and easy to maintain.',
        'Every project — from structured C++ systems like Electricity Billing and Lost & Found to my in-development Tansen concept — is an opportunity to apply core fundamentals in a real context.',
      ],
    },
  ],
  tags: ['Problem Solving', 'Modern Web Apps', 'C++ & OOP', 'Continuous Learning'],
  highlights: [
    {
      icon: 'graduationCap',
      label: 'Education',
      value: `B.Tech CSE · ${ACADEMIC_YEAR}`,
      subtext: `${COLLEGE_SHORT} (${COLLEGE_FULL})`,
    },
    {
      icon: 'code',
      label: 'Core Focus',
      value: 'Full Stack & C++',
      subtext: 'Modern web apps, DSA & OOP',
    },
    {
      icon: 'mapPin',
      label: 'Location',
      value: LOCATION,
      subtext: 'Open to learning & collaboration',
    },
    {
      icon: 'sparkles',
      label: 'Mindset',
      value: 'Build to Learn',
      subtext: 'Practical problem solving through code',
    },
  ],
};

export const SKILL_CATEGORIES = [
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Building responsive, accessible, and interactive user interfaces.',
    accent: 'purple',
    icon: 'layout',
    skills: [
      { name: 'HTML5', icon: 'fileCode' },
      { name: 'CSS3', icon: 'palette' },
      { name: 'JavaScript', icon: 'braces' },
      { name: 'React.js', icon: 'atom' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    description: 'Server-side logic, API architecture, and structured data exchange.',
    accent: 'blue',
    icon: 'server',
    skills: [
      { name: 'Node.js', icon: 'terminal' },
      { name: 'Express.js', icon: 'workflow' },
      { name: 'GraphQL', icon: 'network' },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    description: 'Storing and querying application data with flexible schemas.',
    accent: 'cyan',
    icon: 'database',
    skills: [{ name: 'MongoDB', icon: 'database' }],
  },
  {
    id: 'programming',
    title: 'Programming',
    description: 'Writing structured, object-oriented, and problem-solving code.',
    accent: 'violet',
    icon: 'code2',
    skills: [
      { name: 'C++', icon: 'cpu' },
      { name: 'Python', icon: 'code2' },
    ],
  },
  {
    id: 'core-cs',
    title: 'Core Computer Science',
    description: 'Foundational concepts that power efficient and reliable software.',
    accent: 'indigo',
    icon: 'layers',
    skills: [
      { name: 'Data Structures & Algorithms', icon: 'gitBranch' },
      { name: 'Object-Oriented Programming', icon: 'boxes' },
      { name: 'Operating Systems', icon: 'cpu' },
    ],
  },
];

export const TOTAL_SKILLS_COUNT = SKILL_CATEGORIES.reduce(
  (sum, category) => sum + category.skills.length,
  0
);

export const TANSEN_MOODS = [
  {
    id: 'rainy',
    label: 'Rainy',
    paletteHint: 'Deep blue mist & reflective ambient glow',
    atmosphereTag: 'Calm & Acoustic Mood Concept',
  },
  {
    id: 'sunny',
    label: 'Sunny',
    paletteHint: 'Warm golden tint & bright harmonic energy',
    atmosphereTag: 'Upbeat & Vibrant Mood Concept',
  },
  {
    id: 'cloudy',
    label: 'Cloudy',
    paletteHint: 'Soft violet haze & balanced slate tones',
    atmosphereTag: 'Mellow & Lo-Fi Mood Concept',
  },
  {
    id: 'cold',
    label: 'Cold',
    paletteHint: 'Crisp cyan aurora & frosty glass depth',
    atmosphereTag: 'Ethereal & Ambient Mood Concept',
  },
];

/**
 * Projects Configuration
 * ----------------------
 * Only provide `githubUrl` or `liveUrl` when a real URL exists.
 * Empty strings automatically hide those buttons on the card.
 */
export const PROJECTS = [
  {
    id: 'tansen',
    title: 'Tansen – Weather-Based Music Experience',
    shortTitle: 'Tansen',
    tagline: 'Atmosphere-driven music discovery matched to real-time weather.',
    status: 'In Development',
    statusTone: 'development',
    category: 'Web Concept',
    featured: true,
    image: '/project-tansen.jpg',
    imageAlt:
      'Atmospheric dark futuristic artwork depicting rain clouds, moonlight, glowing sound waves, and a floating glassmorphic music sphere for Tansen',
    description:
      "Tansen is an innovative weather-based music experience designed to connect the weather conditions around users with personalized music recommendations. The goal is to create a listening experience where music matches the atmosphere, whether it's rainy, sunny, cloudy or cold.",
    implementedFeatures: [
      'Project concept, atmospheric UI direction, and feature roadmap',
      'Visual weather-mood palette exploration (Rainy, Sunny, Cloudy, Cold)',
    ],
    plannedFeatures: [
      'Location-based weather detection',
      'Weather API integration',
      'Weather-based music recommendations',
      'Interactive music player',
      'Play, pause, next and previous controls',
      'Dynamic weather-themed backgrounds',
      'Animated sound waves',
      'Responsive interface',
    ],
    technologiesLabel: 'Planned Technologies',
    technologies: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Weather API', 'Music Integration'],
    // Add real repository / deployment URLs when available:
    githubUrl: '',
    liveUrl: '',
    note: 'Currently under active development. Weather API, live audio playback, and recommendation logic are planned and not yet live.',
  },
  {
    id: 'electricity-billing-system',
    title: 'Electricity Billing System',
    shortTitle: 'Electricity Billing',
    tagline: 'Structured & object-oriented billing computation in C++.',
    status: 'Completed',
    statusTone: 'completed',
    category: 'C++ Application',
    featured: false,
    image: '/project-billing.jpg',
    imageAlt:
      'Dark futuristic illustration of a glowing electric circuit grid and glassmorphic power meter interface for Electricity Billing System',
    description:
      'A C++ electricity billing application demonstrating procedural, structured and object-oriented programming. The system handles consumer details, electricity consumption and bill calculations.',
    implementedFeatures: [
      'Consumer detail input and management',
      'Electricity consumption tracking and unit calculations',
      'Bill computation using procedural, structured, and OOP paradigms',
    ],
    plannedFeatures: [],
    technologiesLabel: 'Technologies',
    technologies: ['C++', 'OOP', 'Functions', 'Programming Fundamentals'],
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'lost-and-found-system',
    title: 'Lost & Found Management System',
    shortTitle: 'Lost & Found',
    tagline: 'Indexed item tracking and claim status management in C++.',
    status: 'Completed',
    statusTone: 'completed',
    category: 'C++ Application',
    featured: false,
    image: '/project-lost-found.jpg',
    imageAlt:
      'Dark futuristic illustration of a holographic indexed vault and radar scanner locking onto a glowing cube node for Lost and Found Management System',
    description:
      'A management system designed to maintain records of lost and found items. It supports adding records, searching items by ID, marking items as claimed and displaying unclaimed records.',
    implementedFeatures: [
      'Add new lost and found item records',
      'Search stored items by unique ID',
      'Mark items as claimed and update record status',
      'Display unclaimed item records clearly',
    ],
    plannedFeatures: [],
    technologiesLabel: 'Technologies',
    technologies: ['C++', 'Data Structures', 'OOP', 'Arrays & Functions'],
    githubUrl: '',
    liveUrl: '',
  },
];

export const EDUCATION = [
  {
    id: 'abesec-btech',
    degree: DEGREE,
    institution: `${COLLEGE_SHORT} (${COLLEGE_FULL})`,
    shortInstitution: COLLEGE_FULL,
    period: ACADEMIC_YEAR,
    status: 'Currently Pursuing',
    location: LOCATION,
    focus: [
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Operating Systems',
      'Full Stack Web Development',
    ],
    summary:
      'Building a strong foundation in computer science fundamentals while applying theoretical concepts through C++ applications and modern web development projects.',
  },
];

/**
 * Contact Form Integration Point
 * ------------------------------
 * To enable live message submissions without a custom backend:
 * 1. Create a form on Formspree (https://formspree.io) or a compatible JSON POST endpoint.
 * 2. Set `VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id` in a `.env` file,
 *    OR replace `endpoint` below directly.
 * While `endpoint` is empty, the form still validates inputs and clearly informs
 * visitors that no backend is configured yet, while offering a one-click email draft.
 */
export const CONTACT_CONFIG = {
  heading: "Let's Build Something Together.",
  intro: "Have an idea, project or opportunity? I'd love to connect and collaborate.",
  maxMessageLength: 1500,
  endpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '',
};
