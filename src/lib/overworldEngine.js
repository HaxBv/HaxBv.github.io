import { homeLandmarks, overworldAreas, overworldPaths, overworldWorld, smoothPathD } from '../data/overworld';
import { prefersReducedMotion } from './motion';
import { paintExhibition, paintHouse, paintMailbox, roomBounds } from './museumScenery';

const TAU = Math.PI * 2;
const WORLD = overworldWorld;
const CELL_SIZE = 32;
const PLAYER_RADIUS = 15;
const WALK_SPEED = 225;
const POSITION_KEY = 'haxbv-overworld-position';
const TREE_COLORS = [
  ['#365f45', '#477a58', '#5f916c'],
  ['#2e5a43', '#3f7252', '#568a63'],
  ['#426c48', '#57885b', '#72a272'],
  ['#365a3d', '#4a774c', '#649261'],
];
const FLOWER_COLORS = ['#f5d98d', '#f2a6b8', '#f5eee0', '#b7a6df', '#f2b274'];
const LEAF_COLORS = ['#c9804d', '#d8a45c', '#a86c4e', '#7d9a5b'];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function distanceBetween(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

function mulberry32(seed) {
  return function random() {
    let value = seed += 0x6D2B79F5;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

function distanceToSegmentSquared(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;

  if (!lengthSquared) {
    return (px - ax) ** 2 + (py - ay) ** 2;
  }

  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSquared, 0, 1);
  const x = ax + t * dx;
  const y = ay + t * dy;
  return (px - x) ** 2 + (py - y) ** 2;
}

function distanceToPolyline(x, y, points) {
  let shortest = Infinity;

  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    shortest = Math.min(shortest, distanceToSegmentSquared(x, y, start.x, start.y, end.x, end.y));
  }

  return Math.sqrt(shortest);
}

function starPath(ctx, x, y, outerRadius, innerRadius, points = 8) {
  ctx.beginPath();

  for (let index = 0; index < points * 2; index += 1) {
    const radius = index % 2 === 0 ? outerRadius : innerRadius;
    const angle = -Math.PI / 2 + index * Math.PI / points;
    const pointX = x + Math.cos(angle) * radius;
    const pointY = y + Math.sin(angle) * radius;

    if (index === 0) {
      ctx.moveTo(pointX, pointY);
    } else {
      ctx.lineTo(pointX, pointY);
    }
  }

  ctx.closePath();
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function ellipsePath(ctx, x, y, radiusX, radiusY, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, TAU);
}

function obstacleContains(obstacle, x, y, padding = 0) {
  if (obstacle.type === 'circle') {
    return distanceBetween(x, y, obstacle.x, obstacle.y) < obstacle.radius + padding;
  }

  return (
    x > obstacle.x - padding
    && x < obstacle.x + obstacle.width + padding
    && y > obstacle.y - padding
    && y < obstacle.y + obstacle.height + padding
  );
}

function buildScene() {
  const random = mulberry32(41387);
  const shop = { x: 520, y: 724, width: 340, height: 220 };
  const arena = { x: 1900, y: 680, radius: 100 };
  const ponds = [
    { x: 1734, y: 1306, radiusX: 150, radiusY: 88, rotation: -0.16 },
  ];
  const inkPool = { x: 1220, y: 1460, radiusX: 174, radiusY: 104, rotation: 0.05 };
  const obstacles = [
    { type: 'rect', x: 1118, y: 708, width: 164, height: 111 },
    { type: 'rect', x: shop.x - shop.width / 2, y: 448, width: shop.width, height: 288 },
    { type: 'circle', x: arena.x, y: arena.y, radius: arena.radius },
    { type: 'circle', x: inkPool.x - 98, y: inkPool.y, radius: 88 },
    { type: 'circle', x: inkPool.x, y: inkPool.y + 6, radius: 104 },
    { type: 'circle', x: inkPool.x + 102, y: inkPool.y, radius: 86 },
    { type: 'circle', x: 1068, y: 1440, radius: 32 },
    { type: 'circle', x: 1418, y: 1428, radius: 26 },
    ...ponds.flatMap((pond) => [
      { type: 'circle', x: pond.x - 78, y: pond.y, radius: 76 },
      { type: 'circle', x: pond.x, y: pond.y, radius: 86 },
      { type: 'circle', x: pond.x + 78, y: pond.y, radius: 76 },
    ]),
  ];
  const reserveZones = [
    ...overworldAreas.map((area) => ({ x: area.marker.x, y: area.marker.y, radius: 216 })),
    { x: WORLD.hub.x, y: WORLD.hub.y, radius: 196 },
    { x: shop.x, y: 578, radius: 264 },
    ...ponds.map((pond) => ({ x: pond.x, y: pond.y, radius: Math.max(pond.radiusX, pond.radiusY) + 74 })),
    { x: inkPool.x, y: inkPool.y, radius: 238 },
  ];
  const trees = [];
  const shrubs = [];
  const rocks = [];
  const flowers = [];
  const tufts = [];
  const signs = [
    { x: 668, y: 776, area: overworldAreas[0], rotation: -0.035 },
    { x: 1738, y: 792, area: overworldAreas[1], rotation: 0.04 },
    { x: 1352, y: 1306, area: overworldAreas[2], rotation: -0.03 },
  ];

  function nearReservedZone(x, y, margin = 0) {
    return reserveZones.some((zone) => distanceBetween(x, y, zone.x, zone.y) < zone.radius + margin);
  }

  function nearPath(x, y, margin) {
    return overworldPaths.some((path) => distanceToPolyline(x, y, path.points) < margin);
  }

  for (let gx = 108; gx <= WORLD.width - 88; gx += 148) {
    for (let gy = 106; gy <= WORLD.height - 86; gy += 136) {
      const x = gx + (random() - 0.5) * 66;
      const y = gy + (random() - 0.5) * 60;
      const edgeDistance = Math.min(x, y, WORLD.width - x, WORLD.height - y);
      const chance = edgeDistance < 270 ? 0.8 : 0.42;

      if (random() > chance || nearPath(x, y, 92) || nearReservedZone(x, y, 14)) {
        continue;
      }

      const scale = 0.78 + random() * 0.6 + (edgeDistance < 230 ? 0.16 : 0);
      trees.push({
        x,
        y,
        scale,
        palette: Math.floor(random() * TREE_COLORS.length),
        seed: random() * 1000,
      });
      obstacles.push({ type: 'circle', x, y: y - 6, radius: 18 + scale * 8 });
    }
  }

  for (let index = 0; index < 64; index += 1) {
    const x = 72 + random() * (WORLD.width - 144);
    const y = 74 + random() * (WORLD.height - 148);

    if (nearPath(x, y, 58) || nearReservedZone(x, y, -18)) {
      continue;
    }

    shrubs.push({
      x,
      y,
      scale: 0.45 + random() * 0.55,
      palette: Math.floor(random() * TREE_COLORS.length),
    });
  }

  for (let index = 0; index < 26; index += 1) {
    const x = 80 + random() * (WORLD.width - 160);
    const y = 80 + random() * (WORLD.height - 160);

    if (nearPath(x, y, 52) || nearReservedZone(x, y, -32)) {
      continue;
    }

    const scale = 0.5 + random() * 0.8;
    rocks.push({ x, y, scale, tone: random() });
    obstacles.push({ type: 'circle', x, y: y - 2, radius: 7 + scale * 7 });
  }

  for (let index = 0; index < 340; index += 1) {
    const x = 64 + random() * (WORLD.width - 128);
    const y = 64 + random() * (WORLD.height - 128);

    if (nearPath(x, y, 18)) {
      continue;
    }

    tufts.push({ x, y, scale: 0.55 + random() * 0.75, tone: random() });
  }

  for (let index = 0; index < 126; index += 1) {
    const x = 72 + random() * (WORLD.width - 144);
    const y = 72 + random() * (WORLD.height - 144);

    if (nearPath(x, y, 26) || nearReservedZone(x, y, -80)) {
      continue;
    }

    flowers.push({
      x,
      y,
      scale: 0.55 + random() * 0.7,
      color: FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)],
      petals: 4 + Math.floor(random() * 3),
    });
  }

  const fireflies = Array.from({ length: 54 }, () => ({
    x: 90 + random() * (WORLD.width - 180),
    y: 90 + random() * (WORLD.height - 180),
    phase: random() * TAU,
    speed: 0.35 + random() * 0.7,
    size: 1.2 + random() * 1.8,
    color: random() > 0.34 ? '#f4dd93' : '#f5b28f',
  }));
  const leaves = Array.from({ length: 30 }, () => ({
    x: 60 + random() * (WORLD.width - 120),
    y: 60 + random() * (WORLD.height - 120),
    phase: random() * TAU,
    speed: 0.14 + random() * 0.16,
    scale: 0.55 + random() * 0.8,
    color: LEAF_COLORS[Math.floor(random() * LEAF_COLORS.length)],
  }));

  return {
    trees,
    shrubs,
    rocks,
    flowers,
    tufts,
    signs,
    ponds,
    inkPool,
    fireflies,
    leaves,
    obstacles,
  };
}

function drawGround(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  gradient.addColorStop(0, '#cfdfac');
  gradient.addColorStop(0.48, '#bdd39b');
  gradient.addColorStop(1, '#aec78f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  const light = ctx.createRadialGradient(1220, 760, 80, 1220, 760, 1120);
  light.addColorStop(0, 'rgba(255, 250, 214, 0.24)');
  light.addColorStop(0.55, 'rgba(247, 240, 195, 0.05)');
  light.addColorStop(1, 'rgba(74, 103, 72, 0.14)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  const random = mulberry32(6119);
  const patchColors = ['rgba(95, 128, 77, 0.12)', 'rgba(241, 235, 188, 0.14)', 'rgba(89, 116, 74, 0.08)', 'rgba(255, 247, 200, 0.09)'];

  for (let index = 0; index < 40; index += 1) {
    ctx.fillStyle = patchColors[index % patchColors.length];
    ellipsePath(
      ctx,
      random() * WORLD.width,
      random() * WORLD.height,
      100 + random() * 260,
      60 + random() * 170,
      random() * TAU,
    );
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(91, 126, 77, 0.25)';
  ctx.lineWidth = 1.4;

  for (let index = 0; index < 42; index += 1) {
    const x = random() * WORLD.width;
    const y = random() * WORLD.height;
    ctx.beginPath();
    ctx.moveTo(x - 42, y);
    ctx.quadraticCurveTo(x, y - 10, x + 42, y);
    ctx.stroke();
  }
}

function drawPaths(ctx) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  overworldPaths.forEach((path) => {
    const pathShape = new Path2D(smoothPathD(path.points));
    ctx.strokeStyle = 'rgba(70, 75, 53, 0.15)';
    ctx.lineWidth = 124;
    ctx.stroke(pathShape);
    ctx.strokeStyle = '#c6ae81';
    ctx.lineWidth = 116;
    ctx.stroke(pathShape);
    ctx.strokeStyle = '#f2e4bd';
    ctx.lineWidth = 102;
    ctx.stroke(pathShape);
    ctx.strokeStyle = 'rgba(255, 251, 232, 0.5)';
    ctx.lineWidth = 76;
    ctx.stroke(pathShape);
    ctx.setLineDash([2, 27]);
    ctx.lineDashOffset = 8;
    ctx.strokeStyle = 'rgba(153, 126, 85, 0.34)';
    ctx.lineWidth = 4;
    ctx.stroke(pathShape);
    ctx.setLineDash([]);
  });

  ctx.restore();
}

function drawHub(ctx) {
  const { x, y, radius } = WORLD.hub;
  ctx.save();
  ctx.fillStyle = 'rgba(73, 88, 56, 0.17)';
  ellipsePath(ctx, x + 5, y + 12, radius + 10, radius * 0.94);
  ctx.fill();

  const gradient = ctx.createRadialGradient(x - 35, y - 45, 20, x, y, radius);
  gradient.addColorStop(0, '#fff5d6');
  gradient.addColorStop(0.7, '#efdfb1');
  gradient.addColorStop(1, '#d9c491');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b59b6b';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius - 12, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(143, 120, 77, 0.32)';
  ctx.lineWidth = 2;

  for (let index = 0; index < 12; index += 1) {
    const angle = index * TAU / 12;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * 34, y + Math.sin(angle) * 34);
    ctx.lineTo(x + Math.cos(angle) * (radius - 24), y + Math.sin(angle) * (radius - 24));
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(51, 106, 90, 0.18)';
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, TAU);
  ctx.fill();
  starPath(ctx, x, y, 35, 16);
  ctx.fillStyle = '#d6a746';
  ctx.fill();
  ctx.strokeStyle = '#957034';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  starPath(ctx, x, y, 16, 6);
  ctx.fillStyle = '#3d7767';
  ctx.fill();
  ctx.restore();
}

function drawPond(ctx, pond, index) {
  ctx.save();
  ctx.fillStyle = 'rgba(63, 82, 63, 0.18)';
  ellipsePath(ctx, pond.x + 8, pond.y + 12, pond.radiusX + 14, pond.radiusY + 10, pond.rotation);
  ctx.fill();
  ctx.fillStyle = '#88a379';
  ellipsePath(ctx, pond.x, pond.y, pond.radiusX + 9, pond.radiusY + 7, pond.rotation);
  ctx.fill();

  const water = ctx.createRadialGradient(pond.x - 45, pond.y - 30, 8, pond.x, pond.y, pond.radiusX);
  water.addColorStop(0, '#a8d5c3');
  water.addColorStop(0.55, '#72b1a0');
  water.addColorStop(1, '#4b8981');
  ctx.fillStyle = water;
  ellipsePath(ctx, pond.x, pond.y, pond.radiusX, pond.radiusY, pond.rotation);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 252, 223, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(pond.x - 22, pond.y - 20, pond.radiusX * 0.42, pond.radiusY * 0.27, pond.rotation, 0.2, 2.8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(48, 104, 94, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(pond.x + 34, pond.y + 16, pond.radiusX * 0.4, pond.radiusY * 0.23, pond.rotation, 3.2, 5.7);
  ctx.stroke();

  const random = mulberry32(700 + index * 31);

  for (let pad = 0; pad < 6; pad += 1) {
    const angle = random() * TAU;
    const distance = random() * 0.76;
    const padX = pond.x + Math.cos(angle) * pond.radiusX * distance;
    const padY = pond.y + Math.sin(angle) * pond.radiusY * distance;
    ctx.fillStyle = pad % 2 ? '#5c9470' : '#75a87b';
    ellipsePath(ctx, padX, padY, 10 + random() * 9, 4 + random() * 3, random() * TAU);
    ctx.fill();
  }

  ctx.strokeStyle = '#547857';
  ctx.lineWidth = 2;

  for (let reed = 0; reed < 7; reed += 1) {
    const angle = -0.8 + reed * 0.24 + random() * 0.15;
    const reedX = pond.x + Math.cos(angle) * (pond.radiusX + 3);
    const reedY = pond.y + Math.sin(angle) * (pond.radiusY + 3);
    ctx.beginPath();
    ctx.moveTo(reedX, reedY + 8);
    ctx.quadraticCurveTo(reedX + 4, reedY - 8, reedX - 1, reedY - 23 - random() * 14);
    ctx.stroke();
    ctx.fillStyle = '#8a7552';
    ellipsePath(ctx, reedX - 1, reedY - 28 - random() * 11, 2.6, 6.5, -0.14);
    ctx.fill();
  }

  ctx.restore();
}

function drawToyShop(ctx) {
  const x = 520;
  const groundY = 724;
  ctx.save();
  ctx.translate(x, groundY);

  ctx.fillStyle = 'rgba(80, 64, 62, 0.2)';
  ellipsePath(ctx, 10, 7, 192, 31);
  ctx.fill();
  ctx.fillStyle = '#d9c89e';
  ellipsePath(ctx, 0, -8, 164, 23);
  ctx.fill();

  roundedRect(ctx, -158, -168, 316, 154, 12);
  ctx.fillStyle = '#f4dfba';
  ctx.fill();
  ctx.strokeStyle = '#b58f72';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const roof = ctx.createLinearGradient(0, -280, 0, -164);
  roof.addColorStop(0, '#dc8991');
  roof.addColorStop(1, '#bd6878');
  ctx.beginPath();
  ctx.moveTo(-181, -164);
  ctx.lineTo(0, -282);
  ctx.lineTo(181, -164);
  ctx.closePath();
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.strokeStyle = '#8f5261';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-177, -166);
  ctx.lineTo(0, -279);
  ctx.lineTo(177, -166);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 240, 218, 0.34)';
  ctx.lineWidth = 9;

  for (let stripe = -220; stripe < 220; stripe += 55) {
    ctx.beginPath();
    ctx.moveTo(stripe, -160);
    ctx.lineTo(stripe + 138, -284);
    ctx.stroke();
  }

  ctx.restore();

  ctx.fillStyle = '#f4cf91';
  ctx.beginPath();
  ctx.moveTo(-188, -162);
  ctx.quadraticCurveTo(-194, -145, -173, -145);
  ctx.lineTo(-153, -145);
  ctx.quadraticCurveTo(-145, -155, -137, -145);
  ctx.lineTo(-119, -145);
  ctx.quadraticCurveTo(-110, -155, -101, -145);
  ctx.lineTo(-83, -145);
  ctx.quadraticCurveTo(-74, -155, -65, -145);
  ctx.lineTo(-47, -145);
  ctx.quadraticCurveTo(-38, -155, -29, -145);
  ctx.lineTo(-11, -145);
  ctx.quadraticCurveTo(-2, -155, 7, -145);
  ctx.lineTo(25, -145);
  ctx.quadraticCurveTo(34, -155, 43, -145);
  ctx.lineTo(61, -145);
  ctx.quadraticCurveTo(70, -155, 79, -145);
  ctx.lineTo(97, -145);
  ctx.quadraticCurveTo(106, -155, 115, -145);
  ctx.lineTo(133, -145);
  ctx.quadraticCurveTo(142, -155, 151, -145);
  ctx.lineTo(173, -145);
  ctx.quadraticCurveTo(194, -145, 188, -162);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7d4d51';
  roundedRect(ctx, -22, -112, 58, 82, 5);
  ctx.fill();
  ctx.strokeStyle = '#5b383e';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#e8bd7c';
  ctx.beginPath();
  ctx.arc(25, -70, 3.2, 0, TAU);
  ctx.fill();

  [-114, 88].forEach((windowX) => {
    roundedRect(ctx, windowX, -126, 52, 48, 5);
    ctx.fillStyle = '#85bfb1';
    ctx.fill();
    ctx.strokeStyle = '#5d817d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 228, 0.55)';
    ctx.beginPath();
    ctx.moveTo(windowX + 5, -122);
    ctx.lineTo(windowX + 25, -122);
    ctx.lineTo(windowX + 5, -88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 222, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(windowX + 26, -126);
    ctx.lineTo(windowX + 26, -78);
    ctx.moveTo(windowX, -102);
    ctx.lineTo(windowX + 52, -102);
    ctx.stroke();
  });

  ctx.fillStyle = '#3f786a';
  roundedRect(ctx, -82, -185, 164, 35, 7);
  ctx.fill();
  ctx.strokeStyle = '#2d5d53';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff2cf';
  ctx.font = '700 16px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOY SHOP', 0, -167);

  ctx.fillStyle = '#f2c46f';
  roundedRect(ctx, -42, -225, 84, 40, 6);
  ctx.fill();
  ctx.strokeStyle = '#986646';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#c8667d';
  ctx.beginPath();
  ctx.moveTo(0, -213);
  ctx.bezierCurveTo(-15, -225, -22, -202, 0, -191);
  ctx.bezierCurveTo(22, -202, 15, -225, 0, -213);
  ctx.fill();

  ctx.strokeStyle = '#7b604d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(150, -24);
  ctx.quadraticCurveTo(159, -8, 152, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.4;

  ['#e9988f', '#8ac5ba', '#e9c46d'].forEach((color, index) => {
    const balloonX = 155 + index * 18;
    const balloonY = -105 - index * 23 + Math.sin(index) * 4;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(150, -24);
    ctx.quadraticCurveTo(155 + index * 7, -54, balloonX, balloonY + 18);
    ctx.stroke();
    ctx.fillStyle = color;
    ellipsePath(ctx, balloonX, balloonY, 11, 14, index * 0.2 - 0.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ellipsePath(ctx, balloonX - 3, balloonY - 4, 2.5, 4, -0.3);
    ctx.fill();
  });

  [-128, 112].forEach((toyX, index) => {
    ctx.fillStyle = index ? '#e3b55f' : '#7fae9f';
    roundedRect(ctx, toyX, -27, 27, 27, 4);
    ctx.fill();
    ctx.strokeStyle = index ? '#ad7938' : '#527d73';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = index ? '#9b6430' : '#426b62';
    ctx.beginPath();
    ctx.arc(toyX + 9, -17, 2.2, 0, TAU);
    ctx.arc(toyX + 19, -17, 2.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = index ? '#9b6430' : '#426b62';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(toyX + 14, -11, 4, 0.25, Math.PI - 0.25);
    ctx.stroke();
  });

  ctx.restore();
}

function drawCards(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.17);
  roundedRect(ctx, -22, -34, 44, 64, 5);
  ctx.fillStyle = 'rgba(20, 16, 43, 0.9)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ellipsePath(ctx, 0, -3, 7, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 234, 167, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -3, 15, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawCardArena(ctx) {
  const x = 1900;
  const groundY = 818;
  ctx.save();
  ctx.translate(x, groundY);

  ctx.fillStyle = 'rgba(32, 27, 62, 0.24)';
  ellipsePath(ctx, 8, 2, 198, 53);
  ctx.fill();

  const stone = ctx.createLinearGradient(0, -55, 0, 30);
  stone.addColorStop(0, '#7771a0');
  stone.addColorStop(1, '#4f4a76');
  ctx.fillStyle = stone;
  ellipsePath(ctx, 0, -17, 180, 48);
  ctx.fill();
  ctx.strokeStyle = '#3d385f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#8580ad';
  ellipsePath(ctx, -34, -31, 150, 33);
  ctx.fill();
  ctx.strokeStyle = 'rgba(231, 194, 95, 0.72)';
  ctx.lineWidth = 2.2;
  ellipsePath(ctx, 0, -18, 121, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(231, 194, 95, 0.55)';
  ctx.lineWidth = 4;
  [-112, 112].forEach((postX) => {
    ctx.beginPath();
    ctx.moveTo(postX, -28);
    ctx.lineTo(postX, -175);
    ctx.stroke();
    ctx.fillStyle = '#e7c25f';
    ctx.beginPath();
    ctx.arc(postX, -180, 5, 0, TAU);
    ctx.fill();
  });

  const portal = ctx.createRadialGradient(0, -154, 8, 0, -154, 77);
  portal.addColorStop(0, 'rgba(249, 235, 188, 0.85)');
  portal.addColorStop(0.27, 'rgba(190, 151, 255, 0.64)');
  portal.addColorStop(0.68, 'rgba(121, 82, 203, 0.33)');
  portal.addColorStop(1, 'rgba(95, 67, 173, 0)');
  ctx.fillStyle = portal;
  ctx.beginPath();
  ctx.arc(0, -154, 80, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = 'rgba(211, 181, 255, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -154, 58, 76, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(231, 194, 95, 0.68)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -154, 45, 62, 0, 0, TAU);
  ctx.stroke();

  roundedRect(ctx, -116, -100, 232, 45, 18);
  ctx.fillStyle = '#2c2746';
  ctx.fill();
  ctx.strokeStyle = '#9a82c7';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(166, 124, 234, 0.32)';
  ellipsePath(ctx, 0, -78, 90, 16);
  ctx.fill();

  drawCards(ctx, -72, -142, '#e7c25f');
  drawCards(ctx, 69, -123, '#bca1f0');
  drawCards(ctx, 8, -178, '#e7c25f');

  ctx.strokeStyle = 'rgba(231, 194, 95, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-111, -173);
  ctx.lineTo(-111, -92);
  ctx.moveTo(111, -173);
  ctx.lineTo(111, -92);
  ctx.stroke();

  ctx.restore();
}

function drawInkClearing(ctx, scene) {
  const { inkPool } = scene;
  ctx.save();

  ctx.fillStyle = 'rgba(102, 68, 101, 0.13)';
  ellipsePath(ctx, inkPool.x, inkPool.y - 14, 248, 176, 0.08);
  ctx.fill();

  ctx.strokeStyle = 'rgba(112, 80, 118, 0.24)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 17]);

  for (let ring = 0; ring < 3; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(inkPool.x, inkPool.y - 4, 204 + ring * 20, 137 + ring * 14, 0.04, 0.1, TAU - 0.4);
    ctx.stroke();
  }

  ctx.setLineDash([]);
  ctx.fillStyle = '#7d8c65';
  ellipsePath(ctx, inkPool.x, inkPool.y - 2, inkPool.radiusX + 15, inkPool.radiusY + 13, inkPool.rotation);
  ctx.fill();

  const ink = ctx.createRadialGradient(inkPool.x - 45, inkPool.y - 45, 8, inkPool.x, inkPool.y, inkPool.radiusX);
  ink.addColorStop(0, '#55365f');
  ink.addColorStop(0.46, '#2d203d');
  ink.addColorStop(0.82, '#161122');
  ink.addColorStop(1, '#0e0b17');
  ctx.fillStyle = ink;
  ellipsePath(ctx, inkPool.x, inkPool.y, inkPool.radiusX, inkPool.radiusY, inkPool.rotation);
  ctx.fill();
  ctx.strokeStyle = 'rgba(197, 141, 181, 0.36)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(inkPool.x - 26, inkPool.y - 34, 83, 31, 0.1, 0.15, 2.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 215, 227, 0.13)';
  ctx.beginPath();
  ctx.ellipse(inkPool.x + 42, inkPool.y + 19, 63, 23, -0.12, 3.25, 5.7);
  ctx.stroke();

  const treeX = 1068;
  const treeY = 1440;
  ctx.strokeStyle = 'rgba(23, 16, 28, 0.26)';
  ctx.lineWidth = 27;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(treeX, treeY + 7);
  ctx.bezierCurveTo(treeX - 11, treeY - 50, treeX + 12, treeY - 104, treeX - 7, treeY - 163);
  ctx.stroke();
  ctx.strokeStyle = '#24202c';
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.strokeStyle = '#4d3055';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(treeX - 2, treeY - 10);
  ctx.bezierCurveTo(treeX - 8, treeY - 65, treeX + 9, treeY - 106, treeX - 4, treeY - 155);
  ctx.stroke();
  ctx.lineCap = 'butt';

  const canopy = [
    [treeX - 66, treeY - 169, 48],
    [treeX + 2, treeY - 195, 59],
    [treeX + 68, treeY - 158, 45],
    [treeX - 25, treeY - 142, 38],
    [treeX + 39, treeY - 135, 35],
  ];
  canopy.forEach(([canopyX, canopyY, radius], index) => {
    ctx.fillStyle = index % 2 ? '#33253c' : '#292130';
    ctx.beginPath();
    ctx.arc(canopyX, canopyY, radius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(171, 102, 151, 0.2)';
    ctx.beginPath();
    ctx.arc(canopyX - radius * 0.18, canopyY - radius * 0.2, radius * 0.52, 0, TAU);
    ctx.fill();
  });

  ctx.save();
  ctx.translate(1418, 1428);
  ctx.rotate(0.46);
  ctx.fillStyle = 'rgba(24, 18, 35, 0.35)';
  ellipsePath(ctx, 5, 3, 24, 17);
  ctx.fill();
  ctx.fillStyle = '#32283e';
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.bezierCurveTo(17, -35, 16, 13, 0, 30);
  ctx.bezierCurveTo(-16, 13, -17, -35, 0, -48);
  ctx.fill();
  ctx.strokeStyle = '#b983a5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -35);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.fillStyle = '#0e0b17';
  ctx.beginPath();
  ctx.arc(0, 14, 5, 0, TAU);
  ctx.fill();
  ctx.restore();

  const random = mulberry32(4481);

  for (let splash = 0; splash < 16; splash += 1) {
    const angle = random() * TAU;
    const distance = 154 + random() * 74;
    const splashX = inkPool.x + Math.cos(angle) * distance;
    const splashY = inkPool.y + Math.sin(angle) * distance * 0.53;
    ctx.fillStyle = splash % 3 ? 'rgba(34, 24, 42, 0.7)' : 'rgba(166, 92, 132, 0.42)';
    ellipsePath(ctx, splashX, splashY, 3 + random() * 7, 2 + random() * 4, random() * TAU);
    ctx.fill();
  }

  ctx.restore();
}

function drawTree(ctx, tree) {
  const palette = TREE_COLORS[tree.palette];
  const height = 70 * tree.scale;
  const random = mulberry32(tree.seed);
  ctx.save();
  ctx.translate(tree.x, tree.y);

  ctx.fillStyle = 'rgba(52, 65, 43, 0.2)';
  ellipsePath(ctx, 9, 7, 34 * tree.scale, 11 * tree.scale);
  ctx.fill();

  ctx.strokeStyle = '#675340';
  ctx.lineWidth = 9 * tree.scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-3 * tree.scale, -height * 0.34, 1 * tree.scale, -height * 0.72);
  ctx.stroke();
  ctx.strokeStyle = '#8a6b4d';
  ctx.lineWidth = 3.2 * tree.scale;
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.quadraticCurveTo(-5 * tree.scale, -height * 0.32, 0, -height * 0.65);
  ctx.stroke();
  ctx.lineCap = 'butt';

  const blobs = [
    [-24, -height * 0.68, 28],
    [20, -height * 0.72, 27],
    [-3, -height * 0.92, 32],
    [4, -height * 0.55, 24],
    [-31, -height * 0.9, 18],
    [31, -height * 0.54, 18],
  ];

  blobs.forEach(([blobX, blobY, radius], index) => {
    const jitterX = (random() - 0.5) * 12;
    const jitterY = (random() - 0.5) * 10;
    ctx.fillStyle = palette[index % palette.length];
    ctx.beginPath();
    ctx.arc(blobX * tree.scale + jitterX * tree.scale, blobY + jitterY * tree.scale, radius * tree.scale, 0, TAU);
    ctx.fill();
  });

  ctx.fillStyle = 'rgba(240, 245, 198, 0.2)';
  ctx.beginPath();
  ctx.arc(-7 * tree.scale, -height * 0.86, 14 * tree.scale, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(32, 75, 51, 0.18)';
  ctx.beginPath();
  ctx.arc(15 * tree.scale, -height * 0.59, 18 * tree.scale, 0, TAU);
  ctx.fill();

  ctx.restore();
}

function drawShrub(ctx, shrub) {
  const palette = TREE_COLORS[shrub.palette];
  ctx.save();
  ctx.translate(shrub.x, shrub.y);
  ctx.fillStyle = 'rgba(50, 61, 42, 0.18)';
  ellipsePath(ctx, 3, 3, 18 * shrub.scale, 6 * shrub.scale);
  ctx.fill();
  ctx.fillStyle = palette[1];
  ctx.beginPath();
  ctx.arc(-8 * shrub.scale, -7 * shrub.scale, 10 * shrub.scale, 0, TAU);
  ctx.arc(3 * shrub.scale, -10 * shrub.scale, 13 * shrub.scale, 0, TAU);
  ctx.arc(12 * shrub.scale, -5 * shrub.scale, 9 * shrub.scale, 0, TAU);
  ctx.fill();
  ctx.fillStyle = palette[2];
  ctx.beginPath();
  ctx.arc(-1 * shrub.scale, -15 * shrub.scale, 5 * shrub.scale, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.fillStyle = 'rgba(60, 62, 47, 0.18)';
  ellipsePath(ctx, 3, 4, 13 * rock.scale, 5 * rock.scale);
  ctx.fill();
  ctx.fillStyle = rock.tone > 0.5 ? '#949587' : '#a2a092';
  ctx.beginPath();
  ctx.moveTo(-12 * rock.scale, 0);
  ctx.lineTo(-7 * rock.scale, -12 * rock.scale);
  ctx.lineTo(5 * rock.scale, -15 * rock.scale);
  ctx.lineTo(13 * rock.scale, -5 * rock.scale);
  ctx.lineTo(11 * rock.scale, 2 * rock.scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(241, 235, 203, 0.4)';
  ctx.beginPath();
  ctx.moveTo(-5 * rock.scale, -10 * rock.scale);
  ctx.lineTo(4 * rock.scale, -13 * rock.scale);
  ctx.lineTo(8 * rock.scale, -8 * rock.scale);
  ctx.lineTo(-2 * rock.scale, -6 * rock.scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTuft(ctx, tuft) {
  ctx.save();
  ctx.translate(tuft.x, tuft.y);
  ctx.strokeStyle = tuft.tone > 0.5 ? 'rgba(82, 120, 71, 0.48)' : 'rgba(101, 136, 83, 0.4)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-5 * tuft.scale, 1);
  ctx.quadraticCurveTo(-6 * tuft.scale, -5 * tuft.scale, -8 * tuft.scale, -9 * tuft.scale);
  ctx.moveTo(0, 1);
  ctx.quadraticCurveTo(0, -5 * tuft.scale, -1, -11 * tuft.scale);
  ctx.moveTo(5 * tuft.scale, 1);
  ctx.quadraticCurveTo(7 * tuft.scale, -4 * tuft.scale, 9 * tuft.scale, -7 * tuft.scale);
  ctx.stroke();
  ctx.restore();
}

function drawFlower(ctx, flower) {
  ctx.save();
  ctx.translate(flower.x, flower.y);
  ctx.strokeStyle = 'rgba(75, 113, 62, 0.64)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-2, -5 * flower.scale, 1, -10 * flower.scale);
  ctx.stroke();
  ctx.fillStyle = flower.color;

  for (let petal = 0; petal < flower.petals; petal += 1) {
    const angle = petal * TAU / flower.petals;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * 3 * flower.scale, -10 * flower.scale + Math.sin(angle) * 3 * flower.scale, 2.2 * flower.scale, 0, TAU);
    ctx.fill();
  }

  ctx.fillStyle = '#f1c45e';
  ctx.beginPath();
  ctx.arc(1, -10 * flower.scale, 1.5 * flower.scale, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawAreaIcon(ctx, variant, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.12);

  if (variant === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.78, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.78, 0);
    ctx.closePath();
    ctx.fill();
  } else if (variant === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.9, -size * 0.15, size * 0.78, size * 0.76, 0, size);
    ctx.bezierCurveTo(-size * 0.78, size * 0.76, -size * 0.9, -size * 0.15, 0, -size);
    ctx.fill();
  } else {
    starPath(ctx, 0, 0, size, size * 0.42, 5);
    ctx.fill();
  }

  ctx.restore();
}

function drawSign(ctx, sign) {
  const { area } = sign;
  ctx.save();
  ctx.translate(sign.x, sign.y);
  ctx.rotate(sign.rotation);
  ctx.fillStyle = 'rgba(49, 49, 34, 0.2)';
  ellipsePath(ctx, 5, 8, 78, 10);
  ctx.fill();
  ctx.strokeStyle = '#755737';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -70);
  ctx.stroke();
  ctx.lineCap = 'butt';

  const boardWidth = 191;
  roundedRect(ctx, -boardWidth / 2, -68, boardWidth, 57, 8);
  ctx.fillStyle = '#684d31';
  ctx.fill();
  ctx.strokeStyle = '#4f3822';
  ctx.lineWidth = 3;
  ctx.stroke();
  roundedRect(ctx, -boardWidth / 2 + 4, -64, boardWidth - 8, 49, 5);
  ctx.fillStyle = '#f6e5bb';
  ctx.fill();
  ctx.strokeStyle = 'rgba(126, 88, 50, 0.36)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = area.accent;
  ctx.beginPath();
  ctx.arc(-boardWidth / 2 + 25, -40, 17, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 247, 215, 0.82)';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawAreaIcon(ctx, area.icon, -boardWidth / 2 + 25, -40, 8.5, 'rgba(255, 249, 224, 0.94)');

  ctx.fillStyle = '#4a3929';
  ctx.font = '700 12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const title = area.title.length > 20 ? area.title.replace('Apocalypse Morphosis', 'Apocalypse Morph.') : area.title;
  ctx.fillText(title, -boardWidth / 2 + 49, -42);
  ctx.fillStyle = '#7d6a4f';
  ctx.font = '600 8px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText('PORTAL', -boardWidth / 2 + 49, -27);

  ctx.restore();
}

function paintWorld(scene) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');

  drawGround(ctx);
  drawPaths(ctx);
  scene.ponds.forEach((pond, index) => drawPond(ctx, pond, index));
  drawHub(ctx);
  paintHouse(ctx, homeLandmarks[0].marker.x, homeLandmarks[0].marker.y);
  paintMailbox(ctx, homeLandmarks[1].marker.x, homeLandmarks[1].marker.y);
  drawToyShop(ctx);
  drawCardArena(ctx);
  drawInkClearing(ctx, scene);
  scene.tufts.forEach((tuft) => drawTuft(ctx, tuft));
  scene.flowers.forEach((flower) => drawFlower(ctx, flower));
  scene.rocks.forEach((rock) => drawRock(ctx, rock));
  scene.shrubs.forEach((shrub) => drawShrub(ctx, shrub));
  [...scene.trees].sort((a, b) => a.y - b.y).forEach((tree) => drawTree(ctx, tree));
  scene.signs.forEach((sign) => drawSign(ctx, sign));

  const edgeShade = ctx.createRadialGradient(
    WORLD.width / 2,
    WORLD.height / 2,
    WORLD.width * 0.36,
    WORLD.width / 2,
    WORLD.height / 2,
    WORLD.width * 0.7,
  );
  edgeShade.addColorStop(0, 'rgba(41, 71, 47, 0)');
  edgeShade.addColorStop(1, 'rgba(41, 71, 47, 0.26)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  return canvas;
}

function drawAreaAuras(ctx, time, reduced, activeAreaId) {
  overworldAreas.forEach((area, index) => {
    const pulse = reduced ? 0.5 : (Math.sin(time * 0.0016 + index * 2.1) + 1) / 2;
    const active = area.id === activeAreaId;
    ctx.save();
    ctx.globalAlpha = active ? 0.62 : 0.38;
    ctx.strokeStyle = area.accent;
    ctx.lineWidth = active ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.ellipse(area.entrance.x, area.entrance.y + 2, 51 + pulse * 7, 17 + pulse * 3, 0, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = active ? 0.2 : 0.13;
    const glow = ctx.createRadialGradient(area.entrance.x, area.entrance.y, 2, area.entrance.x, area.entrance.y, 76);
    glow.addColorStop(0, area.accentSecondary);
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(area.entrance.x, area.entrance.y, 78, 29, 0, 0, TAU);
    ctx.fill();

    if (!reduced) {
      for (let mote = 0; mote < 5; mote += 1) {
        const angle = time * 0.00045 + mote * 1.26 + index;
        const radius = 38 + Math.sin(time * 0.0012 + mote) * 9;
        const moteX = area.marker.x + Math.cos(angle) * radius;
        const moteY = area.marker.y - 8 + Math.sin(time * 0.001 + mote * 1.8) * 26 + Math.sin(angle) * 5;
        ctx.globalAlpha = 0.35 + pulse * 0.34;
        ctx.fillStyle = mote % 2 ? area.accentSecondary : area.accent;
        ctx.beginPath();
        ctx.arc(moteX, moteY, 2.1, 0, TAU);
        ctx.fill();
      }
    }

    ctx.restore();
  });
}

function drawAmbient(ctx, scene, time, reduced) {
  if (reduced) {
    return;
  }

  scene.fireflies.forEach((firefly) => {
    const x = firefly.x + Math.sin(time * 0.00022 * firefly.speed + firefly.phase) * 13;
    const y = firefly.y + Math.cos(time * 0.00018 * firefly.speed + firefly.phase) * 8;
    const alpha = 0.24 + ((Math.sin(time * 0.0013 * firefly.speed + firefly.phase) + 1) / 2) * 0.56;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = firefly.color;
    ctx.shadowColor = firefly.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(x, y, firefly.size, 0, TAU);
    ctx.fill();
    ctx.restore();
  });

  scene.leaves.forEach((leaf) => {
    const drift = time * 0.000075 * leaf.speed;
    const x = leaf.x + Math.sin(drift + leaf.phase) * 34;
    const y = leaf.y + ((time * 0.011 * leaf.speed + leaf.phase * 70) % 120) - 60;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(drift * 1.7 + leaf.phase) * 0.9);
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = leaf.color;
    ellipsePath(ctx, 0, 0, 5 * leaf.scale, 2.3 * leaf.scale, 0.5);
    ctx.fill();
    ctx.restore();
  });
}

function drawDestination(ctx, player, time, reduced) {
  if (!player.destination) {
    return;
  }

  const pulse = reduced ? 0.65 : (Math.sin(time * 0.006) + 1) / 2;
  ctx.save();
  ctx.globalAlpha = 0.4 + pulse * 0.4;
  ctx.strokeStyle = '#f1d37d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(player.destination.x, player.destination.y, 14 + pulse * 8, 6 + pulse * 3, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#f4dd96';
  ctx.beginPath();
  ctx.moveTo(player.destination.x, player.destination.y - 18 - pulse * 3);
  ctx.lineTo(player.destination.x + 4, player.destination.y - 11);
  ctx.lineTo(player.destination.x, player.destination.y - 4);
  ctx.lineTo(player.destination.x - 4, player.destination.y - 11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFox(ctx, player, time, reduced, reading = false) {
  const walking = player.moving;
  const stride = walking && !reduced ? Math.sin(player.walkPhase) : 0;
  const bob = walking && !reduced ? Math.abs(Math.sin(player.walkPhase)) * 1.8 : 0;
  const tailSway = reduced ? 0 : Math.sin(time * 0.0022 + player.walkPhase * 0.22) * 4;
  const earTwitch = reduced ? 0 : Math.sin(time * 0.001 - 0.7) * 0.9;
  const flip = player.facingX < 0 ? -1 : 1;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.fillStyle = 'rgba(52, 52, 42, 0.25)';
  ellipsePath(ctx, 1, 3, 24, 7);
  ctx.fill();
  ctx.scale(flip, 1);

  const tail = ctx.createLinearGradient(-83, -41, -9, -22);
  tail.addColorStop(0, '#dc8a50');
  tail.addColorStop(0.56, '#df854b');
  tail.addColorStop(1, '#a94e31');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.bezierCurveTo(-40, 0, -78, -8 + tailSway, -86, -28 + tailSway);
  ctx.quadraticCurveTo(-91, -39 + tailSway, -77, -55 + tailSway);
  ctx.lineTo(-78, -47 + tailSway);
  ctx.quadraticCurveTo(-67, -52 + tailSway, -57, -49 + tailSway);
  ctx.lineTo(-62, -44 + tailSway);
  ctx.bezierCurveTo(-40, -50, -36, -21, -15, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7dfbb';
  ctx.beginPath();
  ctx.moveTo(-86, -28 + tailSway);
  ctx.quadraticCurveTo(-91, -39 + tailSway, -77, -55 + tailSway);
  ctx.lineTo(-78, -47 + tailSway);
  ctx.quadraticCurveTo(-68, -51 + tailSway, -59, -49 + tailSway);
  ctx.lineTo(-68, -38 + tailSway);
  ctx.lineTo(-59, -37 + tailSway);
  ctx.lineTo(-66, -31 + tailSway);
  ctx.lineTo(-55, -21 + tailSway);
  ctx.lineTo(-64, -22 + tailSway);
  ctx.lineTo(-59, -15 + tailSway);
  ctx.quadraticCurveTo(-81, -16 + tailSway, -86, -28 + tailSway);
  ctx.fill();
  ctx.strokeStyle = '#a750345e';
  ctx.lineWidth = 1.4;
  for (const [x, y] of [[-64, -40], [-53, -41], [-50, -27], [-38, -23]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + tailSway * 0.55);
    ctx.quadraticCurveTo(x + 4, y + 2 + tailSway * 0.55, x + 8, y + 6);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(0, reading ? 6 : -bob);
  ctx.strokeStyle = '#8c452c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const frontStep = stride * 4;
  const backStep = stride * -4;
  if (!reading) {
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-8 + backStep, -1);
    ctx.moveTo(7, -12);
    ctx.lineTo(7 + frontStep, -1);
    ctx.stroke();
    ctx.strokeStyle = '#d97647';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-13, -12);
    ctx.lineTo(-13 - backStep * 0.5, -2);
    ctx.moveTo(12, -13);
    ctx.lineTo(12 - frontStep * 0.5, -2);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  const body = ctx.createLinearGradient(-15, -52, 15, -16);
  body.addColorStop(0, '#e38954');
  body.addColorStop(1, '#c66438');
  ctx.fillStyle = body;
  ellipsePath(ctx, 0, -29, 19, 23, -0.12);
  ctx.fill();
  if (reading) {
    ctx.fillStyle = '#8f452e';
    ellipsePath(ctx, 10, -7, 12, 4.5, -0.04);
    ctx.fill();
    ctx.fillStyle = '#cb7043';
    ellipsePath(ctx, -10, -13, 15, 12, -0.22);
    ctx.fill();
    ctx.fillStyle = '#df8b54';
    ellipsePath(ctx, 0, -6, 12, 4.7, 0.05);
    ctx.fill();
  }

  ctx.fillStyle = '#f2d2a4';
  ctx.beginPath();
  ctx.moveTo(5, -42);
  ctx.quadraticCurveTo(18, -41, 17, -29);
  ctx.lineTo(20, -31);
  ctx.lineTo(17, -24);
  ctx.lineTo(19, -24);
  ctx.quadraticCurveTo(14, -17, 10, -14);
  ctx.lineTo(10, -19);
  ctx.lineTo(6, -15);
  ctx.lineTo(6, -20);
  ctx.lineTo(2, -18);
  ctx.quadraticCurveTo(-1, -32, 5, -42);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#795038';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-13, -39);
  ctx.lineTo(7, -22);
  ctx.stroke();
  ctx.fillStyle = '#8c6846';
  roundedRect(ctx, -19, -27, 13, 12, 3);
  ctx.fill();
  ctx.strokeStyle = '#61452f';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#9a2737';
  roundedRect(ctx, -9, -47, 22, 8, 4);
  ctx.fill();
  ctx.strokeStyle = '#6c2634';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#c83b46';
  ctx.beginPath();
  ctx.moveTo(-6, -45);
  ctx.quadraticCurveTo(-24, -48 + tailSway * 0.2, -29, -37 + tailSway * 0.2);
  ctx.lineTo(-24, -35 + tailSway * 0.2);
  ctx.quadraticCurveTo(-18, -43, -4, -41);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-5, -43);
  ctx.quadraticCurveTo(6, -46, 17, -42);
  ctx.lineTo(9, -29);
  ctx.quadraticCurveTo(1, -31, -5, -43);
  ctx.fill();
  ctx.strokeStyle = '#ff9582';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(8, -33);
  ctx.lineTo(13, -39);
  ctx.stroke();

  ctx.save();
  ctx.translate(8, -52 + earTwitch * 0.2);
  if (reading) ctx.rotate(0.20);
  ctx.fillStyle = '#c86136';
  ctx.beginPath();
  ctx.moveTo(-14, 3);
  ctx.lineTo(-17, -18);
  ctx.quadraticCurveTo(-5, -11, 4, -1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, -2);
  ctx.lineTo(12, -20);
  ctx.quadraticCurveTo(19, -8, 17, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a94f30';
  ctx.beginPath();
  ctx.moveTo(-12, -11);
  ctx.lineTo(-8, -1);
  ctx.lineTo(-4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -11);
  ctx.lineTo(9, -1);
  ctx.lineTo(14, -3);
  ctx.closePath();
  ctx.fill();

  const head = ctx.createRadialGradient(1, -12, 2, 9, 0, 24);
  head.addColorStop(0, '#ec9760');
  head.addColorStop(1, '#c65d34');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(8, 0, 17.5, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#f8dfbd';
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.quadraticCurveTo(7, 1, 21, -2);
  ctx.quadraticCurveTo(34, 0, 28, 10);
  ctx.quadraticCurveTo(24, 15, 11, 16);
  ctx.lineTo(2, 16);
  ctx.lineTo(4, 13);
  ctx.lineTo(-5, 13);
  ctx.lineTo(-2, 9);
  ctx.lineTo(-9, 8);
  ctx.lineTo(-5, 5);
  ctx.lineTo(-10, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3c2a2b';
  ellipsePath(ctx, 28, 1, 3.8, 2.8, 0.2);
  ctx.fill();
  ctx.fillStyle = '#2d2124';
  ellipsePath(ctx, reading ? 9 : 7, -4, 2.2, reading ? 1.35 : 2.8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 220, 0.9)';
  ctx.beginPath();
  ctx.arc(reading ? 8.4 : 6.4, reading ? -4.3 : -5.2, 0.7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(221, 111, 95, 0.5)';
  ellipsePath(ctx, 1, 5, 3.4, 2, -0.2);
  ctx.fill();
  ctx.restore();
  if (reading) {
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#765343';
    ctx.beginPath();
    ctx.moveTo(2, -26);
    ctx.lineTo(16, -28);
    ctx.lineTo(24, -24);
    ctx.lineTo(36, -30);
    ctx.lineTo(40, -11);
    ctx.lineTo(25, -4);
    ctx.lineTo(8, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff0cc';
    ctx.beginPath();
    ctx.moveTo(3, -28);
    ctx.quadraticCurveTo(14, -31, 24, -23);
    ctx.quadraticCurveTo(29, -31, 37, -32);
    ctx.lineTo(38, -14);
    ctx.quadraticCurveTo(28, -13, 25, -8);
    ctx.quadraticCurveTo(16, -14, 7, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b68a69';
    ctx.lineWidth = 1;
    for (const offset of [0, 4, 8]) {
      ctx.beginPath();
      ctx.moveTo(9, -25 + offset);
      ctx.quadraticCurveTo(16, -25 + offset, 21, -21 + offset);
      ctx.moveTo(27, -22 + offset);
      ctx.quadraticCurveTo(29, -26 + offset, 34, -27 + offset);
      ctx.stroke();
    }
    ctx.fillStyle = '#cb6e43';
    ellipsePath(ctx, 7, -14, 5, 4, -0.18);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function createGrid(obstacles) {
  const columns = Math.ceil(WORLD.width / CELL_SIZE);
  const rows = Math.ceil(WORLD.height / CELL_SIZE);
  const blocked = new Uint8Array(columns * rows);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = column * CELL_SIZE + CELL_SIZE / 2;
      const y = row * CELL_SIZE + CELL_SIZE / 2;
      blocked[row * columns + column] = isPointWalkable(obstacles, x, y, PLAYER_RADIUS + 2) ? 0 : 1;
    }
  }

  return { columns, rows, blocked };
}

function isPointWalkable(obstacles, x, y, radius = PLAYER_RADIUS) {
  if (x < 32 + radius || x > WORLD.width - 32 - radius || y < 32 + radius || y > WORLD.height - 32 - radius) {
    return false;
  }

  return !obstacles.some((obstacle) => obstacleContains(obstacle, x, y, radius));
}

function lineIsClear(obstacles, startX, startY, endX, endY, radius = PLAYER_RADIUS + 1) {
  const distance = distanceBetween(startX, startY, endX, endY);
  const steps = Math.max(1, Math.ceil(distance / 10));

  for (let step = 1; step <= steps; step += 1) {
    const amount = step / steps;
    const x = lerp(startX, endX, amount);
    const y = lerp(startY, endY, amount);

    if (!isPointWalkable(obstacles, x, y, radius)) {
      return false;
    }
  }

  return true;
}

function heapPush(heap, node) {
  heap.push(node);
  let index = heap.length - 1;

  while (index > 0) {
    const parent = (index - 1) >> 1;

    if (heap[parent].f <= node.f) {
      break;
    }

    heap[index] = heap[parent];
    index = parent;
  }

  heap[index] = node;
}

function heapPop(heap) {
  const first = heap[0];
  const last = heap.pop();

  if (heap.length && last) {
    let index = 0;
    heap[0] = last;

    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let smallest = index;

      if (left < heap.length && heap[left].f < heap[smallest].f) {
        smallest = left;
      }

      if (right < heap.length && heap[right].f < heap[smallest].f) {
        smallest = right;
      }

      if (smallest === index) {
        break;
      }

      [heap[index], heap[smallest]] = [heap[smallest], heap[index]];
      index = smallest;
    }
  }

  return first;
}

function nearestWalkablePoint(obstacles, x, y, maxRadius = 420) {
  if (isPointWalkable(obstacles, x, y)) {
    return { x, y };
  }

  let best = null;
  let bestDistance = Infinity;

  for (let radius = CELL_SIZE; radius <= maxRadius; radius += CELL_SIZE) {
    for (let step = 0; step < 28; step += 1) {
      const angle = step * TAU / 28;
      const pointX = clamp(x + Math.cos(angle) * radius, 48, WORLD.width - 48);
      const pointY = clamp(y + Math.sin(angle) * radius, 48, WORLD.height - 48);

      if (!isPointWalkable(obstacles, pointX, pointY)) {
        continue;
      }

      const pointDistance = distanceBetween(x, y, pointX, pointY);

      if (pointDistance < bestDistance) {
        best = { x: pointX, y: pointY };
        bestDistance = pointDistance;
      }
    }

    if (best) {
      return best;
    }
  }

  return null;
}

function findPath(obstacles, grid, startX, startY, targetX, targetY) {
  if (lineIsClear(obstacles, startX, startY, targetX, targetY)) {
    return [{ x: targetX, y: targetY }];
  }

  const goal = nearestWalkablePoint(obstacles, targetX, targetY);

  if (!goal) {
    return [];
  }

  if (lineIsClear(obstacles, startX, startY, goal.x, goal.y)) {
    return [goal];
  }

  const startColumn = clamp(Math.floor(startX / CELL_SIZE), 0, grid.columns - 1);
  const startRow = clamp(Math.floor(startY / CELL_SIZE), 0, grid.rows - 1);
  const goalColumn = clamp(Math.floor(goal.x / CELL_SIZE), 0, grid.columns - 1);
  const goalRow = clamp(Math.floor(goal.y / CELL_SIZE), 0, grid.rows - 1);
  const startIndex = startRow * grid.columns + startColumn;
  const goalIndex = goalRow * grid.columns + goalColumn;
  const total = grid.columns * grid.rows;
  const scores = new Float32Array(total);
  scores.fill(Infinity);
  scores[startIndex] = 0;
  const previous = new Int32Array(total);
  previous.fill(-1);
  const closed = new Uint8Array(total);
  const open = [];
  const startNode = { index: startIndex, f: 0 };
  heapPush(open, startNode);

  const directions = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
  ];

  while (open.length) {
    const current = heapPop(open);

    if (current.index === goalIndex) {
      const cells = [];
      let index = goalIndex;

      while (index !== startIndex && index !== -1) {
        cells.push(index);
        index = previous[index];
      }

      cells.reverse();
      const points = cells.map((cellIndex) => ({
        x: (cellIndex % grid.columns) * CELL_SIZE + CELL_SIZE / 2,
        y: Math.floor(cellIndex / grid.columns) * CELL_SIZE + CELL_SIZE / 2,
      }));
      points.push(goal);

      const smoothed = [];
      let anchorX = startX;
      let anchorY = startY;
      let cursor = 0;

      while (cursor < points.length) {
        let furthest = points.length - 1;

        while (furthest > cursor && !lineIsClear(obstacles, anchorX, anchorY, points[furthest].x, points[furthest].y)) {
          furthest -= 1;
        }

        const point = points[furthest];
        smoothed.push(point);
        anchorX = point.x;
        anchorY = point.y;
        cursor = furthest + 1;
      }

      return smoothed;
    }

    if (closed[current.index]) {
      continue;
    }

    closed[current.index] = 1;
    const column = current.index % grid.columns;
    const row = Math.floor(current.index / grid.columns);

    directions.forEach(([offsetX, offsetY, cost]) => {
      const nextColumn = column + offsetX;
      const nextRow = row + offsetY;

      if (nextColumn < 0 || nextColumn >= grid.columns || nextRow < 0 || nextRow >= grid.rows) {
        return;
      }

      const nextIndex = nextRow * grid.columns + nextColumn;

      if (grid.blocked[nextIndex] || closed[nextIndex]) {
        return;
      }

      if (offsetX && offsetY) {
        const sideA = row * grid.columns + nextColumn;
        const sideB = nextRow * grid.columns + column;

        if (grid.blocked[sideA] || grid.blocked[sideB]) {
          return;
        }
      }

      const tentative = scores[current.index] + cost;

      if (tentative >= scores[nextIndex]) {
        return;
      }

      scores[nextIndex] = tentative;
      previous[nextIndex] = current.index;
      const deltaX = Math.abs(goalColumn - nextColumn);
      const deltaY = Math.abs(goalRow - nextRow);
      const heuristic = deltaX + deltaY + (Math.SQRT2 - 2) * Math.min(deltaX, deltaY);
      heapPush(open, { index: nextIndex, f: tentative + heuristic });
    });
  }

  return [];
}

function readSavedPosition() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(POSITION_KEY));

    if (
      saved
      && Number.isFinite(saved.x)
      && Number.isFinite(saved.y)
      && Number.isFinite(saved.facingX)
    ) {
      return saved;
    }
  } catch {
    return null;
  }

  return null;
}

export function createOverworld(canvas, { getAreaLabel, onAreaChange, room } = {}) {
  const { left, top, right, bottom } = roomBounds;
  const scene = room ? { obstacles: [
    { type: 'rect', x: 0, y: 0, width: left, height: WORLD.height },
    { type: 'rect', x: right, y: 0, width: WORLD.width - right, height: WORLD.height },
    { type: 'rect', x: left, y: 0, width: right - left, height: top },
    { type: 'rect', x: left, y: bottom, width: right - left, height: WORLD.height - bottom },
    ...room.stations.map(({ marker: { x, y } }) => ({
      type: 'rect', x: x - 58, y: y - 80, width: 116, height: 55,
    })),
  ] } : buildScene();
  const worldCanvas = room ? paintExhibition(WORLD, room) : paintWorld(scene);
  const areas = room ? room.stations : [...overworldAreas, ...homeLandmarks];
  const grid = createGrid(scene.obstacles);
  const context = canvas.getContext('2d');
  const savedPosition = room ? null : readSavedPosition();
  const startPosition = savedPosition && isPointWalkable(scene.obstacles, savedPosition.x, savedPosition.y)
    ? savedPosition
    : room?.spawn ?? WORLD.spawn;
  const player = {
    x: startPosition.x,
    y: startPosition.y,
    facingX: startPosition.facingX || 1,
    moving: false,
    walkPhase: 0,
    path: [],
    destination: null,
  };
  const camera = { x: player.x, y: player.y };
  const view = { width: 1, height: 1, dpr: 1, zoom: 1 };
  const keys = new Set();
  const state = {
    activeAreaId: null,
    inputEnabled: true,
    reduced: prefersReducedMotion(),
    destroyed: false,
    lastTime: performance.now(),
    lastSave: 0,
  };
  const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let animationFrame = 0;

  function notifyArea() {
    let nextArea = null;
    let nextDistance = Infinity;

    areas.forEach((area) => {
      const distance = distanceBetween(player.x, player.y, area.entrance.x, area.entrance.y);

      if (distance < area.promptRadius && distance < nextDistance) {
        nextArea = area;
        nextDistance = distance;
      }
    });

    if ((nextArea?.id || null) !== state.activeAreaId) {
      state.activeAreaId = nextArea?.id || null;
      onAreaChange?.(nextArea);
    }
  }

  function savePosition() {
    if (room) return;
    try {
      sessionStorage.setItem(POSITION_KEY, JSON.stringify({
        x: Math.round(player.x),
        y: Math.round(player.y),
        facingX: player.facingX,
      }));
    } catch {
      return;
    }
  }

  function clearMovement() {
    keys.clear();
    player.path = [];
    player.destination = null;
    player.moving = false;
  }

  function setInputEnabled(enabled) {
    state.inputEnabled = enabled;

    if (!enabled) {
      clearMovement();
    }
  }

  function movePlayerBy(deltaX, deltaY) {
    const nextX = player.x + deltaX;

    if (isPointWalkable(scene.obstacles, nextX, player.y)) {
      player.x = nextX;
    }

    const nextY = player.y + deltaY;

    if (isPointWalkable(scene.obstacles, player.x, nextY)) {
      player.y = nextY;
    }
  }

  function navigateTo(targetX, targetY) {
    const goal = nearestWalkablePoint(scene.obstacles, targetX, targetY);

    if (!goal) {
      return;
    }

    const path = findPath(scene.obstacles, grid, player.x, player.y, goal.x, goal.y);

    if (!path.length) {
      return;
    }

    player.path = path;
    player.destination = path[path.length - 1];
    player.moving = true;
  }

  function moveTo(targetX, targetY) {
    const area = areas.find((item) => distanceBetween(targetX, targetY, item.marker.x, item.marker.y) < 82);
    const goal = area ? area.entrance : { x: targetX, y: targetY };
    navigateTo(goal.x, goal.y);
  }

  function updateMovement(delta) {
    if (!state.inputEnabled) {
      return;
    }

    let horizontal = 0;
    let vertical = 0;

    if (keys.has('left')) horizontal -= 1;
    if (keys.has('right')) horizontal += 1;
    if (keys.has('up')) vertical -= 1;
    if (keys.has('down')) vertical += 1;

    if (horizontal || vertical) {
      player.path = [];
      player.destination = null;
      const length = Math.hypot(horizontal, vertical);
      const step = WALK_SPEED * delta;
      const previousX = player.x;
      const previousY = player.y;
      movePlayerBy(horizontal / length * step, vertical / length * step);
      const movedX = player.x - previousX;
      const movedY = player.y - previousY;
      player.moving = Math.abs(movedX) + Math.abs(movedY) > 0.01;

      if (Math.abs(movedX) > 0.01) {
        player.facingX = Math.sign(movedX);
      }

      if (player.moving) {
        player.walkPhase += delta * 11;
      }

      return;
    }

    if (!player.path.length) {
      player.moving = false;
      return;
    }

    const waypoint = player.path[0];
    const deltaX = waypoint.x - player.x;
    const deltaY = waypoint.y - player.y;
    const distance = Math.hypot(deltaX, deltaY);
    const step = WALK_SPEED * delta;

    if (distance <= Math.max(step, 2.5)) {
      player.x = waypoint.x;
      player.y = waypoint.y;
      player.path.shift();

      if (!player.path.length) {
        player.moving = false;
        player.destination = null;
      }

      return;
    }

    const moveX = deltaX / distance * step;
    const moveY = deltaY / distance * step;
    player.x += moveX;
    player.y += moveY;
    player.facingX = Math.abs(moveX) > 0.05 ? Math.sign(moveX) : player.facingX;
    player.moving = true;
    player.walkPhase += delta * 11;
  }

  function updateCamera(delta) {
    const halfWidth = view.width / view.zoom / 2;
    const halfHeight = view.height / view.zoom / 2;
    const minX = room ? Math.min(left + halfWidth, (left + right) / 2) : Math.min(halfWidth, WORLD.width / 2);
    const maxX = room ? Math.max(right - halfWidth, (left + right) / 2) : Math.max(WORLD.width - halfWidth, WORLD.width / 2);
    const minY = room ? Math.min(top + halfHeight, (top + bottom) / 2) : Math.min(halfHeight, WORLD.height / 2);
    const maxY = room ? Math.max(bottom - halfHeight, (top + bottom) / 2) : Math.max(WORLD.height - halfHeight, WORLD.height / 2);
    const targetX = clamp(player.x, minX, maxX);
    const targetY = clamp(player.y, minY, maxY);
    const easing = state.reduced ? 1 : 1 - Math.exp(-delta * 6.2);
    camera.x = lerp(camera.x, targetX, easing);
    camera.y = lerp(camera.y, targetY, easing);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();

    if (!bounds.width || !bounds.height) {
      return;
    }

    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.width = bounds.width;
    view.height = bounds.height;
    view.zoom = room
      ? clamp(Math.min(bounds.width / 1190, bounds.height / 755), 0.56, 1.22)
      : clamp(Math.min(bounds.width / 1280, bounds.height / 800), 0.62, 1.15);
    canvas.width = Math.round(bounds.width * view.dpr);
    canvas.height = Math.round(bounds.height * view.dpr);
    updateCamera(1);
  }

  function render(time) {
    context.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    context.clearRect(0, 0, view.width, view.height);
    context.fillStyle = room?.floor[1] ?? '#b5c995';
    context.fillRect(0, 0, view.width, view.height);
    context.save();
    context.translate(view.width / 2 - camera.x * view.zoom, view.height / 2 - camera.y * view.zoom);
    context.scale(view.zoom, view.zoom);
    context.drawImage(worldCanvas, 0, 0);
    if (!room) {
      drawAreaAuras(context, time, state.reduced, state.activeAreaId);
      drawAmbient(context, scene, time, state.reduced);
    }
    drawDestination(context, player, time, state.reduced);
    drawFox(context, player, time, state.reduced);
    if (room) {
      context.textBaseline = 'middle';
      context.textAlign = 'center';
      context.font = room.kind === 'cards' ? 'bold 20px Georgia' : 'bold 19px system-ui';
      for (const station of areas) {
        const label = getAreaLabel(station.title);
        const { x, y } = station.marker;
        const width = context.measureText(label).width + 26;
        context.fillStyle = room.floor[1];
        context.fillRect(x - width / 2, y + 26, width, 32);
        context.strokeStyle = station.id === state.activeAreaId ? room.light : room.accent + '75';
        context.strokeRect(x - width / 2, y + 26, width, 32);
        context.fillStyle = room.light;
        context.fillText(label, x, y + 42);
      }
    }
    context.restore();
  }

  function loop(time) {
    if (state.destroyed) {
      return;
    }

    const delta = Math.min((time - state.lastTime) / 1000, 0.05);
    state.lastTime = time;
    updateMovement(delta);
    updateCamera(delta);
    notifyArea();
    render(time);

    if (time - state.lastSave > 1400) {
      savePosition();
      state.lastSave = time;
    }

    animationFrame = requestAnimationFrame(loop);
  }

  function handleKeyDown(event) {
    if (!state.inputEnabled || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const target = event.target;

    if (
      target instanceof HTMLElement
      && target !== canvas
      && target.closest('a, button, input, textarea, select, [contenteditable]')
    ) {
      return;
    }

    const key = event.key.toLowerCase();
    const nextKey = {
      w: 'up', arrowup: 'up',
      s: 'down', arrowdown: 'down',
      a: 'left', arrowleft: 'left',
      d: 'right', arrowright: 'right',
    }[key];

    if (nextKey) {
      event.preventDefault();
      keys.add(nextKey);
    }
  }

  function handleKeyUp(event) {
    const key = event.key.toLowerCase();
    const nextKey = {
      w: 'up', arrowup: 'up',
      s: 'down', arrowdown: 'down',
      a: 'left', arrowleft: 'left',
      d: 'right', arrowright: 'right',
    }[key];

    if (nextKey) {
      keys.delete(nextKey);
    }
  }

  function handleBlur() {
    keys.clear();
  }

  function handlePointerDown(event) {
    if (!state.inputEnabled || (event.button !== undefined && event.button !== 0)) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const screenX = event.clientX - bounds.left;
    const screenY = event.clientY - bounds.top;
    const worldX = camera.x + (screenX - view.width / 2) / view.zoom;
    const worldY = camera.y + (screenY - view.height / 2) / view.zoom;
    moveTo(worldX, worldY);
    canvas.focus({ preventScroll: true });
  }

  function handleVisibilityChange() {
    state.lastTime = performance.now();

    if (document.hidden) {
      savePosition();
    }
  }

  function handleMotionChange(event) {
    state.reduced = event.matches;
  }

  function handlePageHide() {
    savePosition();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);
  window.addEventListener('pagehide', handlePageHide);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  reducedMotionQuery?.addEventListener?.('change', handleMotionChange);
  canvas.addEventListener('pointerdown', handlePointerDown);
  resize();
  notifyArea();
  animationFrame = requestAnimationFrame(loop);

  return {
    destroy() {
      state.destroyed = true;
      savePosition();
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery?.removeEventListener?.('change', handleMotionChange);
      canvas.removeEventListener('pointerdown', handlePointerDown);
    },
    getPlayerPosition() {
      return { x: player.x, y: player.y };
    },
    moveTo,
    setInputEnabled,
  };
}
