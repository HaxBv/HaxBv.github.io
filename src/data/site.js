export const overworldTheme = {
  background: '#17251C',
  surface: '#22372A',
  surfaceStrong: '#2E4A36',
  accent: '#E8C56A',
  accentSecondary: '#A9DCC8',
  text: '#F5EFD9',
  textMuted: '#B7C4AD',
  backdropGradient:
    'radial-gradient(circle at 22% 10%, rgba(232, 197, 106, 0.12), transparent 32%), radial-gradient(circle at 80% 24%, rgba(169, 220, 200, 0.08), transparent 30%), linear-gradient(160deg, #1C2E22 0%, #17251C 56%, #122017 100%)',
  effects: [],
  decorations: [],
  motif: 'star',
};

export const siteTheme = {
  background: '#211D2B',
  surface: '#302A40',
  surfaceStrong: '#3B3450',
  accent: '#C5A9E8',
  accentSecondary: '#A9DCC8',
  text: '#F0EAF7',
  textMuted: '#B8AEC6',
  backdropGradient:
    'radial-gradient(circle at 18% 12%, rgba(197, 169, 232, 0.13), transparent 30%), radial-gradient(circle at 84% 18%, rgba(169, 220, 200, 0.08), transparent 26%), linear-gradient(160deg, #211D2B 0%, #1C1826 55%, #18141F 100%)',
  effects: [],
  decorations: [],
  motif: 'star',
};

export const site = {
  name: 'Jeremy Mamani',
  handle: 'HaxBv',
  role: 'Game Developer',
  specialization: 'Pixel Artist & Aspiring 3D Creator',
  summary:
    "I'm a game developer passionate about strategy games, meaningful stories, and bringing original characters to life. With a foundation in pixel art and gameplay programming, I'm expanding my skills in 3D modeling and animation to create increasingly ambitious experiences.",
  about: {
    lead: 'A lifelong passion for creating characters and worlds.',
    paragraphs: [
      'I started out drawing characters and imagining what kind of stories they might live in. Making games gave me a way to take those ideas off the page and let someone else explore them.',
      "At Tecsup, I’ve been learning to build both sides of a game: the characters you see and the systems you interact with. I enjoy moving between a pixel-art canvas and the code that makes a mechanic work.",
      "Pixel art is still where I feel most at home. I’m exploring 3D modeling, animation, AI and visual effects to give the worlds I imagine more room to grow. I want to make original games whose characters and choices stay with you.",
    ],
  },
  skills: {
    lead: 'I like taking on projects that make me learn something new. Every time I work through a problem I haven’t seen before, I get a little closer to the independent programmer I want to become.',
    groups: [
      { title: 'Game Engines', items: ['Unity', 'Unreal Engine'] },
      { title: 'Programming', items: ['C#', 'C++'] },
      { title: 'Web Technologies', items: ['HTML', 'CSS'] },
      { title: '2D Art & Design', items: ['Aseprite', 'Adobe Photoshop', 'Pixel Art'] },
      { title: '3D & Animation', note: 'Currently developing these skills.', items: ['Autodesk 3ds Max', '3D Modeling', '3D Animation'] },
      { title: 'Development Tools', items: ['Git', 'GitHub', 'Visual Studio', 'Visual Studio Code', 'OpenCode'] },
      { title: 'Multimedia', items: ['CapCut'] },
      { title: 'Areas of Interest', items: ['Gameplay Programming', 'Game AI', 'Level Design', 'Shaders', 'Visual Effects', 'Audio', 'Interactive Storytelling'] },
    ],
  },
  experience: {
    lead: 'What I built at game jams',
    games: [
      {
        title: 'Candy Night',
        year: 2025,
        href: 'https://haxbv.itch.io/candy-night',
        description: 'A Halloween candy hunt where the same map can hide two different routes. Switch from normal to trick mode when your usual path runs out. The map changes, new areas open up, and the candy you find gets you to the next level.',
        roles: ['2D Art', 'Programming'],
      },
      {
        title: 'Ecos de Tinta',
        year: 2026,
        href: 'https://haxbv.itch.io/ecos-de-tinta',
        description: 'Ecos de Tinta started with an idea from Apocalypse Morphosis and found its own identity along the way. We took the 2D pixel art into 2.5D, gave the characters chibi proportions and turned an early survival roguelite into a beat ’em up with a path through levels to a final boss.',
        roles: ['2D Art', 'Programming', 'Level development', 'Visual design'],
      },
    ],
  },
  featured: {
    'apocalypse-morphosis': 'An action game about a shapeshifting ink entity defending Earth from an invasion of its own kind. Switch forms, combine abilities and fight to maintain control.',
    'happy-toy-shop': 'A colorful toy shop game focused on serving customers and experiencing everyday life behind the counter.',
    cardwars: 'A pixel-art strategy card game where players summon characters through portals and compete across a tactical battlefield.',
  },
  contact: {
    heading: "Tell me what you’re working on",
    body: "If you’re making a game and think I could help with programming or art, I’d love to hear what you have in mind. I’m interested in internships, junior game development roles, freelance work and collaborations with indie teams.",
    email: 'jeremymamani832@gmail.com',
    links: [
      { label: 'GitHub', href: 'https://github.com/HaxBv' },
      { label: 'Upwork', href: 'https://www.upwork.com/freelancers/~01a75d464416dbdbb6?mp_source=share' },
      { label: 'itch.io', href: 'https://haxbv.itch.io/' },
    ],
  },
};

export const navigation = [
  { label: 'Home', to: '/', sectionId: null },
  { label: 'Projects', to: '/projects', sectionId: 'projects' },
  { label: 'Skills', to: '/skills', sectionId: 'skills' },
  { label: 'About', to: '/about', sectionId: 'about' },
  { label: 'Experience', to: '/experience', sectionId: 'experience' },
  { label: 'Contact', to: '/contact', sectionId: 'contact' },
];
