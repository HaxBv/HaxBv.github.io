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
      'Ever since I was a child, drawing has been one of my favorite ways to express ideas. Over the years, I imagined countless characters and stories, and eventually discovered that game development could bring those ideas to life.',
      "I'm currently studying at Tecsup, where I've been expanding my knowledge of game development, programming and digital art. My projects allow me to combine creativity with technical problem-solving, from designing pixel-art characters to building interactive gameplay systems.",
      "While pixel art remains one of my strongest interests, I'm also exploring 3D modeling, animation, artificial intelligence and visual effects. My long-term goal is to develop original games with memorable characters, engaging mechanics and compelling stories.",
    ],
  },
  skills: {
    lead: 'I enjoy learning new things and joining projects that help me grow as an independent programmer.',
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
    lead: 'Two games built at game jams.',
    games: [
      {
        title: 'Candy Night',
        year: 2025,
        href: 'https://haxbv.itch.io/candy-night',
        description: 'A Halloween game in which you switch between normal mode and trick mode. Trick mode changes the map and opens new areas. Collect candy around the map to advance to the next level.',
        roles: ['2D Art', 'Programming'],
      },
      {
        title: 'Ecos de Tinta',
        year: 2026,
        href: 'https://haxbv.itch.io/ecos-de-tinta',
        description: 'A companion project based on Apocalypse Morphosis, with chibi characters and a shift from 2D to 2.5D pixel art. It began as a survival roguelite and became a linear beat ’em up with levels and a final boss.',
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
    heading: "Let's Create Something Together.",
    body: "I'm interested in internships, junior game development opportunities, freelance projects and collaborations with indie teams. If you're working on a game or have an idea you'd like to discuss, feel free to get in touch.",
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
