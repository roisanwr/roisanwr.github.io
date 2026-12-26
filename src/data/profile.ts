export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface RecognitionItem {
  year: string;
  title: string;
  organization: string;
  detail: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const profile = {
  fullName: 'Taqiyuddin Rois Anwar',
  shortName: 'Rois Anwar',
  role: 'Full-Stack Developer, Local AI Builder & 3D Creative Technologist',
  headline: 'Flying through five years of software systems, local AI, and 3D craft.',
  subheadline:
    'Scroll to pilot through chronological portal gates from 2021 to 2026: multi-tenant Go and Laravel platforms, local RAG pipelines, and real-time WebGL.',
  location: 'Jakarta, Indonesia',
  availability: 'Open for full-stack, AI systems, and interactive 3D web collaborations',
  photo: '/images/fotoku.jpeg',
  education: {
    institution: 'Politeknik STMI Jakarta',
    degree: 'Bachelor of Applied Science, Automotive Industry Information Systems',
    gpa: '3.6 / 4.0',
    graduation: 'Jun 2027',
  },
  contact: {
    email: 'roisanwar44@gmail.com',
    phone: '+62 812-9819-1151',
    whatsappUrl: 'https://wa.me/6281298191151',
    githubUrl: 'https://github.com/roisanwr',
    githubHandle: 'github.com/roisanwr',
    instagramUrl: 'https://instagram.com/roisanwr',
  },
  bio: [
    'I build software across the entire stack: high-throughput Go and Laravel backends, responsive TypeScript interfaces, local vector-backed AI pipelines, and 3D scenes in Blender and WebGL.',
    'Every portal gate along this flight path marks a chapter in that progression, from student leadership and teaching UI/UX to shipping automotive factory ERPs and multi-tenant SaaS ecosystems.',
  ],
  experiences: [
    {
      id: 'mada-wikri',
      company: 'PT Mada Wikri Tunggal',
      role: 'Full-Stack Developer Intern',
      period: 'Feb 2026 - Present',
      location: 'Jakarta, Indonesia',
      highlights: [
        'Architected a centralized full-stack production tracking system digitizing legacy paper-based workflows.',
        'Translated plant stakeholder requirements into scalable UI/UX designs and relational software architectures.',
        'Supported cross-functional IT operations, network optimization, and internal multimedia asset production.',
      ],
    },
    {
      id: 'azrina-solusi',
      company: 'PT Azrina Solusi Indonesia',
      role: 'Lead Full-Stack Developer',
      period: 'Oct 2024 - Jan 2025',
      location: 'Indonesia',
      highlights: [
        'Led a 3-person team developing an end-to-end attendance and automated payroll management system in native PHP.',
        'Digitized field supervisor paper tracking into a centralized relational database with automated monthly payroll logic.',
      ],
    },
    {
      id: 'pondok-it',
      company: 'Pondok IT Oase Ilmu',
      role: 'UI/UX & Multimedia Design Instructor',
      period: 'Jul 2024 - 2025',
      location: 'Indonesia',
      highlights: [
        'Designed and delivered a multimedia curriculum covering UI/UX principles, graphic design, and video editing.',
        'Mentored junior high students through hands-on digital product projects from wireframes to finished media.',
      ],
    },
  ] as ExperienceItem[],
  recognitions: [
    {
      year: '2024',
      title: 'Top 10 Finalist, Indonesian Chatbot Championship Challenge',
      organization: 'Terra AI & AI Impact',
      detail: 'Engineered "Moja", a generative AI chatbot with structured contextual prompting and guided conversation flows.',
    },
    {
      year: '2021 - 2023',
      title: 'President of FUTURE',
      organization: 'English Student Association',
      detail: 'Led student programs, strategy, and cross-team coordination for two consecutive terms.',
    },
  ] as RecognitionItem[],
  skills: [
    {
      category: 'Languages',
      items: ['TypeScript', 'JavaScript', 'Go', 'PHP', 'Python', 'SQL', 'HTML / CSS'],
    },
    {
      category: 'Frameworks & 3D Web',
      items: ['React 19', 'Next.js', 'Laravel 12', 'Go Fiber', 'Three.js / R3F', 'GSAP', 'Tailwind CSS', 'Prisma ORM'],
    },
    {
      category: 'Data, AI & Infrastructure',
      items: ['PostgreSQL', 'MySQL', 'Supabase', 'Qdrant Vector DB', 'Local LLMs & RAG', 'TensorFlow / Keras', 'Docker', 'Linux'],
    },
    {
      category: 'Creative & 3D Production',
      items: ['Blender 3D', 'UI/UX Design', 'Motion & Video Editing', 'Interactive Prototyping'],
    },
  ] as SkillGroup[],
  languages: ['Indonesian (Fluent)', 'English (Conversational)', 'Arabic Fushah (Conversational)'],
};
