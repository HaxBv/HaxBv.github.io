export const exhibitionRooms = {
  'apocalypse-morphosis': {
    kind: 'ink',
    label: 'The ink archive',
    floor: ['#211827', '#110d16'],
    accent: '#f28caa',
    light: '#ffb59c',
    stations: [
      ['Overview', 'about', 900, 760],
      ['Combat & forms', 'gameplay transformations', 1200, 560],
      ['Character archive', 'gallery', 1500, 760],
      ['Development & links', 'process contribution status links', 1500, 1000],
    ],
  },
  'happy-toy-shop': {
    kind: 'toy',
    label: 'The toy shop',
    floor: ['#773c58', '#3e243d'],
    accent: '#ffc0d2',
    light: '#ffe1a2',
    stations: [
      ['Welcome counter', 'about', 1200, 570],
      ['Shop routine', 'gameplay', 1510, 800],
      ['Display window', 'gallery', 890, 800],
      ['Project links', 'process contribution status links', 1510, 1000],
    ],
  },
  cardwars: {
    kind: 'cards',
    label: 'The summoning hall',
    floor: ['#3a2f53', '#1b192d'],
    accent: '#d4b9ff',
    light: '#ffd592',
    stations: [
      ['Field guide', 'about', 880, 780],
      ['Tactics table', 'gameplay', 1200, 575],
      ['Card archive', 'gallery', 1520, 780],
      ['Development & links', 'process contribution status links', 1520, 1000],
    ],
  },
};

export function createExhibition(room) {
  const spawn = { x: 1200, y: 1005 };
  return {
    ...room,
    spawn,
    stations: room.stations.map(([title, sections, x, y]) => ({
      id: sections.split(' ')[0],
      title,
      sections: sections.split(' '),
      entrance: { x, y },
      marker: { x, y },
      promptRadius: 105,
    })),
  };
}
