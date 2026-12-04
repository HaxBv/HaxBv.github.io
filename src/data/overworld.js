export const overworldWorld = {
  width: 2400,
  height: 1700,
  spawn: { x: 1200, y: 920 },
  hub: { x: 1200, y: 840, radius: 132 },
};

export const overworldPaths = [
  {
    id: 'toy',
    points: [
      { x: 1200, y: 860 },
      { x: 1070, y: 868 },
      { x: 946, y: 824 },
      { x: 820, y: 776 },
      { x: 696, y: 753 },
      { x: 592, y: 752 },
      { x: 520, y: 762 },
    ],
  },
  {
    id: 'cards',
    points: [
      { x: 1238, y: 860 },
      { x: 1394, y: 874 },
      { x: 1552, y: 860 },
      { x: 1712, y: 828 },
      { x: 1842, y: 810 },
      { x: 1900, y: 812 },
    ],
  },
  {
    id: 'ink',
    points: [
      { x: 1200, y: 880 },
      { x: 1176, y: 1010 },
      { x: 1186, y: 1128 },
      { x: 1208, y: 1238 },
      { x: 1220, y: 1270 },
    ],
  },
];

export const overworldAreas = [
  {
    id: 'toy',
    projectSlug: 'happy-toy-shop',
    title: 'Happy Toy Shop',
    locationKey: 'The Toy Store',
    accent: '#F2A6B8',
    accentSecondary: '#F6D38B',
    icon: 'star',
    marker: { x: 520, y: 748 },
    entrance: { x: 520, y: 764 },
    promptRadius: 172,
  },
  {
    id: 'cards',
    projectSlug: 'cardwars',
    title: 'CardWars',
    locationKey: 'The Summoning Table',
    accent: '#A68AE8',
    accentSecondary: '#E7C25F',
    icon: 'diamond',
    marker: { x: 1900, y: 804 },
    entrance: { x: 1900, y: 818 },
    portalLift: 88,
    promptRadius: 178,
  },
  {
    id: 'ink',
    projectSlug: 'apocalypse-morphosis',
    title: 'Apocalypse Morphosis',
    locationKey: 'The Ink Clearing',
    accent: '#BB7EA8',
    accentSecondary: '#C45A6C',
    icon: 'drop',
    marker: { x: 1220, y: 1286 },
    entrance: { x: 1220, y: 1268 },
    promptRadius: 176,
  },
];

export const homeLandmarks = [
  {
    id: 'house', title: 'Jeremy’s house', locationKey: 'The courtyard', route: '/about',
    icon: 'house', accent: '#F3CC82', accentSecondary: '#DDA379',
    marker: { x: 1200, y: 811 }, entrance: { x: 1200, y: 862 }, promptRadius: 104,
  },
  {
    id: 'mail', title: 'Mailbox', locationKey: 'The courtyard', route: '/contact',
    icon: 'mail', accent: '#BEE1CE', accentSecondary: '#87C7B5',
    marker: { x: 1330, y: 881 }, entrance: { x: 1330, y: 910 }, promptRadius: 76,
  },
];

export function smoothPathD(points) {
  if (!points?.length) {
    return '';
  }

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const previous = points[index - 1] || current;
    const following = points[index + 2] || next;
    const controlOne = {
      x: current.x + (next.x - previous.x) / 6,
      y: current.y + (next.y - previous.y) / 6,
    };
    const controlTwo = {
      x: next.x - (following.x - current.x) / 6,
      y: next.y - (following.y - current.y) / 6,
    };
    path += ` C ${controlOne.x.toFixed(1)} ${controlOne.y.toFixed(1)}, ${controlTwo.x.toFixed(1)} ${controlTwo.y.toFixed(1)}, ${next.x} ${next.y}`;
  }

  return path;
}
