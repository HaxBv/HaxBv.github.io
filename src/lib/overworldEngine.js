import { homeLandmarks, overworldAreas, overworldPaths, overworldWorld, smoothPathD } from '../data/overworld';
import { prefersReducedMotion } from './motion';
import { loadExteriorArt, paintCourtyard, paintExhibition, paintHouse, paintLandmark, paintMailbox, roomBounds } from './museumScenery';
import { activePortalContains, createProjectPortals, drawProjectPortals } from './projectPortals';
import { drawFox } from './overworldFox';
import { forestPaletteCount, paintGround, paintPaths, paintPond, paintShrub, paintTree, paintUnderstory } from './overworldTerrain';

const TAU = Math.PI * 2;
const WORLD = overworldWorld;
const CELL_SIZE = 32;
const PLAYER_RADIUS = 15;
const WALK_SPEED = 225;
const POSITION_KEY = 'haxbv-overworld-position';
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
    { type: 'rect', x: 1087, y: 665, width: 226, height: 154 },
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
    { x: 668, y: 776, area: overworldAreas[0] },
    { x: 1738, y: 792, area: overworldAreas[1] },
    { x: 1352, y: 1306, area: overworldAreas[2] },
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
        palette: Math.floor(random() * forestPaletteCount),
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
      palette: Math.floor(random() * forestPaletteCount),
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
  ctx.fillStyle = '#2c383462';
  ctx.fillRect(-11, 2, 30, 7);
  ctx.fillStyle = '#3e3029';
  ctx.fillRect(-5, -45, 10, 51);
  ctx.fillStyle = '#8e6445';
  ctx.fillRect(-4, -43, 4, 46);
  ctx.fillStyle = '#312b28';
  ctx.fillRect(-94, -61, 188, 43);
  ctx.fillRect(-90, -65, 180, 51);
  ctx.fillStyle = '#895d3e';
  ctx.fillRect(-90, -60, 180, 40);
  ctx.fillStyle = '#c08c55';
  ctx.fillRect(-90, -60, 180, 3);
  ctx.fillStyle = '#46332b';
  ctx.fillRect(-85, -55, 170, 30);
  ctx.fillStyle = area.accent;
  ctx.fillRect(-82, -52, 24, 24);
  drawAreaIcon(ctx, area.icon, -70, -40, 7, '#372933');

  ctx.fillStyle = '#f4deb5';
  ctx.font = '700 12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const title = area.title.length > 20 ? area.title.replace('Apocalypse Morphosis', 'Apocalypse Morph.') : area.title;
  ctx.fillText(title, -53, -40, 134);

  ctx.restore();
}

function paintWorld(scene, art = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');

  paintGround(ctx, WORLD);
  paintPaths(ctx, WORLD, overworldPaths, smoothPathD);
  paintUnderstory(ctx, scene);
  scene.shrubs.forEach((shrub) => paintShrub(ctx, shrub));
  scene.ponds.forEach((pond) => paintPond(ctx, pond));
  paintCourtyard(ctx, WORLD.hub);
  paintHouse(ctx, homeLandmarks[0].marker.x, homeLandmarks[0].marker.y, art.cottage);
  paintMailbox(ctx, homeLandmarks[1].marker.x, homeLandmarks[1].marker.y);
  if (art.toy) paintLandmark(ctx, art.toy, overworldAreas[0].marker.x, 742, 360);
  else drawToyShop(ctx);
  if (art.cards) paintLandmark(ctx, art.cards, overworldAreas[1].marker.x, 856, 376);
  else drawCardArena(ctx);
  if (art.ink) paintLandmark(ctx, art.ink, scene.inkPool.x, 1581, 446);
  else drawInkClearing(ctx, scene);
  ctx.imageSmoothingEnabled = false;
  [...scene.trees].sort((a, b) => a.y - b.y).forEach((tree) => paintTree(ctx, tree));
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
  const goalCells = new Set();
  // A walkable entrance can share a cell whose center sits inside a wall.
  for (let row = Math.max(0, goalRow - 2); row <= Math.min(grid.rows - 1, goalRow + 2); row += 1) {
    for (let column = Math.max(0, goalColumn - 2); column <= Math.min(grid.columns - 1, goalColumn + 2); column += 1) {
      const index = row * grid.columns + column;
      const x = column * CELL_SIZE + CELL_SIZE / 2;
      const y = row * CELL_SIZE + CELL_SIZE / 2;
      if (!grid.blocked[index] && lineIsClear(obstacles, x, y, goal.x, goal.y)) {
        goalCells.add(index);
      }
    }
  }
  if (!goalCells.size) return [];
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

    if (goalCells.has(current.index)) {
      const cells = [];
      let index = current.index;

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

export function createOverworld(canvas, { getAreaLabel, onAreaChange, onPortalEnter, room } = {}) {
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
  let worldCanvas = room ? paintExhibition(WORLD, room) : paintWorld(scene);
  const areas = room ? room.stations : [...overworldAreas, ...homeLandmarks];
  const portals = room ? [] : createProjectPortals(overworldAreas);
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

  if (!room) {
    void loadExteriorArt().then((art) => {
      if (!state.destroyed && Object.values(art).some(Boolean)) worldCanvas = paintWorld(scene, art);
    });
  }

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
    const portal = portals.find((entry) => entry.area.id === state.activeAreaId);
    const portalCameraY = portal ? Math.min(player.y, portal.y + halfHeight - 115) : player.y;
    const targetY = clamp(portalCameraY, minY, maxY);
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

  function render(time, delta) {
    context.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    context.clearRect(0, 0, view.width, view.height);
    context.fillStyle = room?.floor[1] ?? '#b5c995';
    context.fillRect(0, 0, view.width, view.height);
    context.save();
    context.translate(view.width / 2 - camera.x * view.zoom, view.height / 2 - camera.y * view.zoom);
    context.scale(view.zoom, view.zoom);
    context.imageSmoothingEnabled = Boolean(room);
    context.drawImage(worldCanvas, 0, 0);
    if (!room) {
      drawAreaAuras(context, time, state.reduced, state.activeAreaId);
      drawAmbient(context, scene, time, state.reduced);
      drawProjectPortals(context, portals, state.activeAreaId, time, delta, state.reduced);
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
    notifyArea();
    updateCamera(delta);
    render(time, delta);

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
    if (onPortalEnter && activePortalContains(portals, state.activeAreaId, worldX, worldY)) {
      onPortalEnter();
      return;
    }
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
