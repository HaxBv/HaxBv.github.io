const betaUrl = 'https://haxbv.itch.io/apocalypsemorphosis';
const forms = ['Inkman', 'Maximwolf', 'Shadow', 'Zero'];
const technologies = ['Unity', 'C#', 'Aseprite'];

export const apocalypse = {
  en: {
    genre: 'Action / Transformation-Based Combat',
    status: 'Original Beta Discontinued — Reimagining Planned',
    tagline: 'One hero. Many forms. A world worth protecting.',
    intro: 'Inkman found a new home on Earth. When shapeshifters from his own world invade, he must turn his newfound abilities against his own kind without losing sight of who he is.',
    about: {
      title: 'A new home, an old enemy',
      paragraphs: [
        'After escaping his home planet, Inkman arrives on Earth and discovers he can take on different forms. His refuge becomes a battleground when an army of shapeshifters from his own world threatens it.',
        'To defend Earth, Inkman has to lean on powers that can pull him away from his own identity. Returning to his original form is how he keeps hold of it.',
      ],
      facts: [
        { label: 'Genre', value: 'Action / Transformation-Based Combat' },
        { label: 'Setting', value: 'Earth' },
        { label: 'Core tension', value: 'Power versus identity' },
      ],
    },
    gameplay: { title: 'Change forms. Keep control.' },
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
        { title: 'Reimagining the project', description: 'The original beta was discontinued. An improved version is planned for the future.' },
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
    statusNote: 'The original beta is playable and its core mechanics work, but some animations and sound effects were left unfinished. The beta was discontinued, and a reimagined version is planned.',
    links: [{ label: 'Play Original Beta', href: betaUrl }],
    forms,
    technologies,
  },
  es: {
    genre: 'Acción / Combate con transformaciones',
    status: 'Beta original cancelada — Nueva versión prevista',
    tagline: 'Un héroe. Múltiples formas. Un mundo que proteger.',
    intro: 'Inkman encontró un nuevo hogar en la Tierra. Cuando los cambiaformas de su planeta la invaden, debe usar sus nuevos poderes contra los suyos sin olvidar quién es.',
    about: {
      title: 'Un nuevo hogar, un viejo enemigo',
      paragraphs: [
        'Tras escapar de su planeta natal, Inkman llega a la Tierra y descubre que puede adoptar distintas formas. Su refugio se convierte en un campo de batalla cuando un ejército de cambiaformas de su propio mundo amenaza el planeta.',
        'Para defender la Tierra, Inkman debe recurrir a poderes que ponen en riesgo su identidad. Volver a su forma original es la manera de conservarla.',
      ],
      facts: [
        { label: 'Género', value: 'Acción / Combate con transformaciones' },
        { label: 'Ambientación', value: 'La Tierra' },
        { label: 'Conflicto central', value: 'Poder frente a identidad' },
      ],
    },
    gameplay: { title: 'Cambia de forma sin perder el control' },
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
        { title: 'Una nueva versión', description: 'La beta original se canceló. Está previsto retomar el proyecto con una versión mejorada.' },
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
    statusNote: 'La beta original es jugable y sus mecánicas principales funcionan, aunque quedaron animaciones y efectos de sonido sin terminar. La beta se canceló y está prevista una nueva versión.',
    links: [{ label: 'Jugar beta original', href: betaUrl }],
    forms,
    technologies,
  },
};
