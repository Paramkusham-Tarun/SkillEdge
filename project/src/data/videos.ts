export type Plan = 'Basic' | 'Pro' | 'Premium';

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  thumbnail: string;
  duration: string;
  instructor: string;
  category: string;
  plan: Plan;
  tags: string[];
}

export const videos: VideoItem[] = [
  // ── Basic ─────────────────────────────────────────────────────────────────
  {
    id: 'b1',
    title: 'Introduction to Web Development',
    description: 'A beginner-friendly overview of HTML, CSS, and JavaScript fundamentals that form the backbone of every modern website.',
    youtubeId: 'UB1O30fR-EE',
    thumbnail: 'https://img.youtube.com/vi/UB1O30fR-EE/maxresdefault.jpg',
    duration: '1h 02m',
    instructor: 'Traversy Media',
    category: 'Web Dev',
    plan: 'Basic',
    tags: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 'b2',
    title: 'CSS Flexbox Crash Course',
    description: 'Master the CSS Flexbox layout model from scratch with real-world examples and common patterns used in production UIs.',
    youtubeId: '3YW65K6LcIA',
    thumbnail: 'https://img.youtube.com/vi/3YW65K6LcIA/maxresdefault.jpg',
    duration: '44m',
    instructor: 'Traversy Media',
    category: 'CSS',
    plan: 'Basic',
    tags: ['CSS', 'Flexbox', 'Layout'],
  },
  {
    id: 'b3',
    title: 'JavaScript for Beginners',
    description: 'Learn JavaScript from the ground up — variables, functions, loops, DOM manipulation, and event handling.',
    youtubeId: 'hdI2bqOjy3c',
    thumbnail: 'https://img.youtube.com/vi/hdI2bqOjy3c/maxresdefault.jpg',
    duration: '1h 40m',
    instructor: 'Traversy Media',
    category: 'JavaScript',
    plan: 'Basic',
    tags: ['JavaScript', 'DOM', 'Events'],
  },
  {
    id: 'b4',
    title: 'Git & GitHub Full Course',
    description: 'Everything you need to start using version control professionally — init, commit, branch, merge, pull requests and more.',
    youtubeId: 'RGOj5yH7evk',
    thumbnail: 'https://img.youtube.com/vi/RGOj5yH7evk/maxresdefault.jpg',
    duration: '1h 08m',
    instructor: 'freeCodeCamp',
    category: 'Tools',
    plan: 'Basic',
    tags: ['Git', 'GitHub', 'Version Control'],
  },

  // ── Pro ───────────────────────────────────────────────────────────────────
  {
    id: 'p1',
    title: 'React JS Crash Course',
    description: 'Build modern UIs with React — components, props, state, hooks (useState, useEffect), and React Router from scratch.',
    youtubeId: 'w7ejDZ8SWv8',
    thumbnail: 'https://img.youtube.com/vi/w7ejDZ8SWv8/maxresdefault.jpg',
    duration: '1h 48m',
    instructor: 'Traversy Media',
    category: 'React',
    plan: 'Pro',
    tags: ['React', 'Hooks', 'JSX'],
  },
  {
    id: 'p2',
    title: 'TypeScript Full Course for Beginners',
    description: 'Add static typing to your JavaScript projects. Covers types, interfaces, generics, enums, and integrating TS with React.',
    youtubeId: 'BwuLxPH8IDs',
    thumbnail: 'https://img.youtube.com/vi/BwuLxPH8IDs/maxresdefault.jpg',
    duration: '2h 00m',
    instructor: 'freeCodeCamp',
    category: 'TypeScript',
    plan: 'Pro',
    tags: ['TypeScript', 'Types', 'Generics'],
  },
  {
    id: 'p3',
    title: 'Node.js & Express Crash Course',
    description: 'Build REST APIs from scratch with Node.js and Express — routing, middleware, JSON responses, and connecting to databases.',
    youtubeId: 'L72fhGm1tfE',
    thumbnail: 'https://img.youtube.com/vi/L72fhGm1tfE/maxresdefault.jpg',
    duration: '1h 18m',
    instructor: 'Traversy Media',
    category: 'Backend',
    plan: 'Pro',
    tags: ['Node.js', 'Express', 'REST API'],
  },
  {
    id: 'p4',
    title: 'Tailwind CSS Full Course',
    description: 'Build beautiful, responsive interfaces rapidly with Tailwind utility classes — no custom CSS needed.',
    youtubeId: 'dFgzHOX84xQ',
    thumbnail: 'https://img.youtube.com/vi/dFgzHOX84xQ/maxresdefault.jpg',
    duration: '1h 32m',
    instructor: 'Dave Gray',
    category: 'CSS',
    plan: 'Pro',
    tags: ['Tailwind', 'CSS', 'Responsive'],
  },

  // ── Premium ───────────────────────────────────────────────────────────────
  {
    id: 'pr1',
    title: 'Next.js 14 Full Stack App',
    description: 'Build a production-grade full-stack application with Next.js 14 App Router, Server Components, Server Actions, and Prisma ORM.',
    youtubeId: 'wm5gMKuwSYk',
    thumbnail: 'https://img.youtube.com/vi/wm5gMKuwSYk/maxresdefault.jpg',
    duration: '4h 22m',
    instructor: 'Traversy Media',
    category: 'Next.js',
    plan: 'Premium',
    tags: ['Next.js', 'App Router', 'Prisma'],
  },
  {
    id: 'pr2',
    title: 'Docker & Kubernetes for Developers',
    description: 'Containerize your apps with Docker and orchestrate them with Kubernetes — the skills every senior developer needs.',
    youtubeId: 'kTp5xUtcalw',
    thumbnail: 'https://img.youtube.com/vi/kTp5xUtcalw/maxresdefault.jpg',
    duration: '3h 15m',
    instructor: 'freeCodeCamp',
    category: 'DevOps',
    plan: 'Premium',
    tags: ['Docker', 'Kubernetes', 'DevOps'],
  },
  {
    id: 'pr3',
    title: 'System Design Interview Masterclass',
    description: 'Learn how to design scalable distributed systems — load balancers, databases, caching, microservices, and real-world architectures.',
    youtubeId: 'i53Gi_K3o7I',
    thumbnail: 'https://img.youtube.com/vi/i53Gi_K3o7I/maxresdefault.jpg',
    duration: '2h 40m',
    instructor: 'Gaurav Sen',
    category: 'Architecture',
    plan: 'Premium',
    tags: ['System Design', 'Scalability', 'Interviews'],
  },
  {
    id: 'pr4',
    title: 'AWS Cloud Practitioner Essentials',
    description: 'A comprehensive introduction to AWS services, core infrastructure concepts, security, pricing, and cloud deployment patterns.',
    youtubeId: 'SOTamWNgDKc',
    thumbnail: 'https://img.youtube.com/vi/SOTamWNgDKc/maxresdefault.jpg',
    duration: '5h 27m',
    instructor: 'freeCodeCamp',
    category: 'Cloud',
    plan: 'Premium',
    tags: ['AWS', 'Cloud', 'DevOps'],
  },
];

export const PLAN_ORDER: Record<Plan, number> = { Basic: 1, Pro: 2, Premium: 3 };

export function canAccess(userPlan: Plan, videoPlan: Plan): boolean {
  return PLAN_ORDER[userPlan] >= PLAN_ORDER[videoPlan];
}
