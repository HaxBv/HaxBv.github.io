const betaUrl = 'https://haxbv.itch.io/apocalypsemorphosis';
const forms = ['Inkman', 'Maximwolf', 'Shadow', 'Zero'];
const technologies = ['Unity', 'C#', 'Aseprite'];

export const apocalypse = {
  en: {
    genre: 'Action / Transformation-Based Combat',
    status: 'Playable beta · Development paused',
    tagline: 'One hero. Many forms. A world worth protecting.',
    intro: 'Inkman found a new home on Earth. When shapeshifters from his own world invade, he must turn his newfound abilities against his own kind without losing sight of who he is.',
    about: {
      title: 'How far can Inkman go to protect his new home?',
      paragraphs: [
        'Inkman escaped his home planet and found refuge on Earth. When an army of shapeshifters from that same world follows, the forms he discovered here become his way of fighting back.',
        'I built the combat around the pull between power and identity. Switching forms gives Inkman another way to handle a fight, but staying transformed too long puts his control at risk. Returning to his base form is part of the rhythm of battle.',
      ],
      facts: [
        { label: 'Genre', value: 'Action / Transformation-Based Combat' },
        { label: 'Setting', value: 'Earth' },
        { label: 'Core tension', value: 'Power versus identity' },
      ],
    },
    gameplay: { title: 'The rhythm of changing forms' },
    features: [
      { title: 'Transformations', description: 'Switch forms in real time to use different combat abilities.', tags: [], icon: 'rune', emphasis: true },
      { title: 'Combat & Combos', description: 'Combine attacks and abilities across forms as you adapt to each encounter.', tags: [], icon: 'spark' },
      { title: 'Out of Control', description: 'Stay transformed for too long and Inkman risks losing control and forgetting who he is. Return to his base form to regain control.', tags: [], icon: 'cross' },
    ],
    process: {
      title: 'How the original beta took shape',
      stages: [
        { title: 'The concept', description: 'The project began with a combat question: what if switching forms expanded your options, but staying transformed came at a cost?' },
        { title: 'Building the core', description: 'Development focused on making transformations part of combat. The characters and their abilities took shape alongside 2D pixel art and level design.' },
        { title: 'Playable beta', description: 'The original beta reached a playable state with functioning characters and abilities. Some animations and sound effects were still unfinished.' },
        { title: 'Pausing development', description: 'The beta remains available on itch.io. A new version is planned that combines ideas from Apocalypse Morphosis and Ecos de Tinta.' },
      ],
    },
    contribution: {
      title: 'My contributions',
      credits: [
        { title: 'Pixel Art', description: 'Produced 2D pixel art for the game.' },
        { title: 'Programming', description: 'Implemented gameplay mechanics and character abilities in Unity using C#.' },
        { title: 'Level Design', description: 'Designed and built gameplay environments.' },
        { title: 'Sound Design', description: 'Worked on game audio. Some sound effects remained incomplete in the beta.' },
      ],
    },
    statusNote: 'The beta is playable on itch.io. Development is paused while I plan an improved version that takes the best of Apocalypse Morphosis and Ecos de Tinta.',
    links: [{ label: 'Play Original Beta', href: betaUrl }],
    forms,
    formDescriptions: {
      Inkman: 'The base form. Return to Inkman periodically to stay in control.',
      Maximwolf: 'Maximwolf comes into his own as the fight wears on. Every hit he takes makes him more powerful.',
      Shadow: 'Shadow hits hard and stays alive by staying mobile. He’s the form for pressing the attack.',
      Zero: 'Zero brings the artillery. Dig in and power him up, or use his range to break up groups of enemies from a distance.',
    },
    technologies,
  },
  es: {
    genre: 'Acción / Combate con transformaciones',
    status: 'Beta jugable · Desarrollo en pausa',
    tagline: 'Un héroe. Múltiples formas. Un mundo que proteger.',
    intro: 'Inkman encontró un nuevo hogar en la Tierra. Cuando los cambiaformas de su planeta la invaden, debe usar sus nuevos poderes contra los suyos sin olvidar quién es.',
    about: {
      title: '¿Hasta dónde llegará Inkman para defender su hogar?',
      paragraphs: [
        'Inkman escapó de su planeta y encontró refugio en la Tierra. Cuando llega un ejército de cambiaformas de su propio mundo, las formas que descubrió aquí se convierten en su manera de defender ese hogar.',
        'Quería que el combate jugara con la tensión entre el poder y la identidad. Cambiar de forma abre nuevas opciones, pero mantener la transformación demasiado tiempo pone en riesgo el control. Volver a ser Inkman es parte del ritmo de la pelea.',
      ],
      facts: [
        { label: 'Género', value: 'Acción / Combate con transformaciones' },
        { label: 'Ambientación', value: 'La Tierra' },
        { label: 'Conflicto central', value: 'Poder frente a identidad' },
      ],
    },
    gameplay: { title: 'El ritmo de las transformaciones' },
    features: [
      { title: 'Transformaciones', description: 'Cambia de forma en tiempo real para acceder a distintas habilidades de combate.', tags: [], icon: 'rune', emphasis: true },
      { title: 'Combate y combos', description: 'Encadena ataques y habilidades de distintas formas para adaptarte a cada enfrentamiento.', tags: [], icon: 'spark' },
      { title: 'Fuera de control', description: 'Si permanece transformado demasiado tiempo, Inkman corre el riesgo de perder el control y olvidar quién es. Vuelve a su forma base para recuperarlo.', tags: [], icon: 'cross' },
    ],
    process: {
      title: 'Cómo tomó forma la beta original',
      stages: [
        { title: 'El concepto', description: 'El proyecto partió de una pregunta: ¿y si cambiar de forma ampliara tus opciones de combate, pero mantener la transformación tuviera un coste?' },
        { title: 'Desarrollo del núcleo jugable', description: 'El desarrollo se centró en integrar las transformaciones en el combate. Los personajes y sus habilidades tomaron forma junto con el pixel art 2D y el diseño de niveles.' },
        { title: 'Beta jugable', description: 'La beta original llegó a un estado jugable, con los personajes y sus habilidades funcionando. Algunas animaciones y algunos efectos de sonido quedaron pendientes.' },
        { title: 'Pausa en el desarrollo', description: 'La beta sigue disponible en itch.io. Está prevista una nueva versión que combine ideas de Apocalypse Morphosis y Ecos de Tinta.' },
      ],
    },
    contribution: {
      title: 'Mis aportes',
      credits: [
        { title: 'Pixel art', description: 'Produje contenido de pixel art 2D para el juego.' },
        { title: 'Programación', description: 'Implementé mecánicas de juego y habilidades de los personajes en Unity con C#.' },
        { title: 'Diseño de niveles', description: 'Diseñé y construí escenarios jugables.' },
        { title: 'Diseño sonoro', description: 'Trabajé en el audio del juego. Algunos efectos de sonido quedaron incompletos en la beta.' },
      ],
    },
    statusNote: 'La beta es jugable en itch.io. El desarrollo está en pausa mientras preparo una versión mejorada que reúna lo mejor de Apocalypse Morphosis y Ecos de Tinta.',
    links: [{ label: 'Jugar beta original', href: betaUrl }],
    forms,
    formDescriptions: {
      Inkman: 'La forma base. Vuelve a Inkman cada cierto tiempo para conservar el control.',
      Maximwolf: 'Maximwolf brilla en las peleas largas. Cada golpe que aguanta lo vuelve más poderoso.',
      Shadow: 'Shadow golpea fuerte y sobrevive estando en movimiento. Es la forma para mantener la presión sobre el enemigo.',
      Zero: 'Zero trae la artillería. Puede potenciarse antes de atacar o aprovechar su alcance para dispersar grupos de enemigos desde lejos.',
    },
    technologies,
  },
};
