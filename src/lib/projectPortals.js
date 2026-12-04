const circle = Math.PI * 2;
const radius = 85;
const pixel = 2;

const snap = (value) => Math.round(value / pixel) * pixel;
const ease = (value) => value * value * (3 - 2 * value);

function seed(index, variation) {
  const value = Math.sin(index * 81.7 + variation * 13.2) * 43758.5453;
  return value - Math.floor(value);
}

export function createProjectPortals(areas) {
  return areas.map((area, index) => ({
    area,
    x: area.marker.x,
    y: area.marker.y - (area.portalLift ?? 114),
    openness: 0,
    edge: Array.from({ length: 56 }, (_, point) => {
      const angle = point / 56 * circle;
      return {
        x: Math.cos(angle),
        y: Math.sin(angle),
        variation: (seed(point, index) - .5) * 15,
      };
    }),
    stars: Array.from({ length: 68 }, (_, point) => ({
      x: (seed(point, index + 4) - .5) * radius * 2,
      y: (seed(point, index + 27) - .5) * radius * 2,
      depth: seed(point, index + 83),
    })),
  }));
}

function outline(ctx, portal, width, height) {
  ctx.beginPath();
  portal.edge.forEach(({ x, y, variation }, index) => {
    const edgeX = snap(x * (width + variation * width / radius));
    const edgeY = snap(y * (height + variation));
    if (index === 0) ctx.moveTo(edgeX, edgeY);
    else ctx.lineTo(edgeX, edgeY);
  });
  ctx.closePath();
}

function paintSpace(ctx, portal, time, reduced) {
  const deep = ctx.createRadialGradient(-20, 20, 2, 0, 0, radius * 1.18);
  deep.addColorStop(0, '#201a42');
  deep.addColorStop(.65, '#0c1026');
  deep.addColorStop(1, '#050612');
  ctx.fillStyle = deep;
  ctx.fillRect(-radius - 10, -radius - 10, (radius + 10) * 2, (radius + 10) * 2);

  ctx.save();
  ctx.translate(-25, 24);
  ctx.rotate(-.58);
  ctx.scale(1, .45);
  const nebula = ctx.createRadialGradient(0, 0, 2, 0, 0, 103);
  nebula.addColorStop(0, portal.area.accent + '56');
  nebula.addColorStop(.48, portal.area.accent + '22');
  nebula.addColorStop(1, portal.area.accent + '00');
  ctx.fillStyle = nebula;
  ctx.fillRect(-103, -103, 206, 206);
  ctx.restore();

  for (const { x, y, depth } of portal.stars) {
    const starX = snap(x + (reduced ? 0 : Math.sin(time / 2600 + depth * 9) * depth * 4));
    const starY = snap(y);
    const bright = depth > .88;
    ctx.globalAlpha = reduced ? .72 : .58 + Math.sin(time / 740 + depth * 21) * .22;
    ctx.fillStyle = bright ? '#fff6d7' : depth > .55 ? portal.area.accent : '#aeb8e6';
    ctx.fillRect(starX, starY, bright ? 4 : pixel, bright ? 4 : pixel);
    if (bright) {
      ctx.fillRect(starX + 1, starY - 3, 2, 10);
      ctx.fillRect(starX - 3, starY + 1, 10, 2);
    }
  }
  ctx.globalAlpha = 1;
}

function paintFractures(ctx, portal, width, height, time, opening) {
  const { accent, accentSecondary } = portal.area;
  ctx.lineJoin = 'miter';
  for (let index = 0; index < portal.edge.length; index += 7) {
    const edge = portal.edge[index];
    const reach = 9 + Math.sin(time / 280 + index) * 3 + opening * (10 + index % 6);
    const edgeX = edge.x * (width + edge.variation * width / radius);
    const edgeY = edge.y * (height + edge.variation);
    ctx.globalAlpha = .65 + opening * .3;
    ctx.strokeStyle = index % 2 ? accent : accentSecondary;
    ctx.lineWidth = pixel;
    ctx.beginPath();
    ctx.moveTo(snap(edgeX), snap(edgeY));
    ctx.lineTo(snap(edgeX + edge.x * reach * .5 - edge.y * 7), snap(edgeY + edge.y * reach * .5 + edge.x * 7));
    ctx.lineTo(snap(edgeX + edge.x * reach), snap(edgeY + edge.y * reach));
    ctx.stroke();
  }

  for (let index = 0; index < 16; index += 1) {
    const angle = index / 16 * circle + seed(index, 8);
    const age = (time / 1200 + seed(index, 11)) % 1;
    const distance = 8 + age * (22 + 26 * opening);
    const x = snap(Math.cos(angle) * (width + distance));
    const y = snap(Math.sin(angle) * (height + distance) + age * 8);
    ctx.globalAlpha = (1 - age) * .84;
    ctx.fillStyle = index % 3 ? accent : '#fff2cd';
    ctx.fillRect(x, y, index % 3 ? pixel : 4, pixel);
  }
  ctx.globalAlpha = 1;
}

export function drawProjectPortals(ctx, portals, activeId, time, delta, reduced) {
  for (const portal of portals) {
    const active = portal.area.id === activeId;
    portal.openness = reduced
      ? Number(active)
      : Math.max(0, Math.min(1, portal.openness + delta * (active ? 1 / .7 : -1 / .34)));
    if (!portal.openness) continue;

    // The initial seam rises before the center tears open into a circle.
    const rise = ease(Math.min(1, portal.openness / .43));
    const bloom = ease(Math.max(0, (portal.openness - .17) / .83));
    const width = 2 + (radius - 2) * bloom;
    const height = 4 + (radius - 4) * rise;
    const { accent, accentSecondary } = portal.area;
    ctx.save();
    ctx.translate(snap(portal.x), snap(portal.y + 22 * (1 - rise)));

    const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, radius * 1.65);
    halo.addColorStop(0, accent + '45');
    halo.addColorStop(.62, accent + '27');
    halo.addColorStop(1, accent + '00');
    ctx.fillStyle = halo;
    ctx.globalAlpha = .55 + .45 * bloom;
    ctx.fillRect(-radius * 1.65, -radius * 1.65, radius * 3.3, radius * 3.3);
    ctx.globalAlpha = 1;

    if (!reduced && bloom > .22) paintFractures(ctx, portal, width, height, time, 1 - bloom);

    outline(ctx, portal, width, height);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#16142a';
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.save();
    ctx.clip();
    paintSpace(ctx, portal, time, reduced);
    ctx.restore();

    ctx.strokeStyle = accent + '85';
    ctx.lineWidth = 8;
    ctx.stroke();
    const border = ctx.createLinearGradient(-radius, -radius, radius, radius);
    border.addColorStop(0, accentSecondary);
    border.addColorStop(.28, '#fff4d6');
    border.addColorStop(.57, accent);
    border.addColorStop(.82, '#ffefd7');
    border.addColorStop(1, accentSecondary);
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

export function activePortalContains(portals, activeId, x, y) {
  const portal = portals.find((entry) => entry.area.id === activeId);
  return Boolean(portal && portal.openness > .85 && Math.hypot(x - portal.x, y - portal.y) <= radius + 5);
}
