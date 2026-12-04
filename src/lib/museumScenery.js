export const roomBounds = { left: 660, top: 430, right: 1740, bottom: 1120 };
const pavingColors = ['#92836c', '#a49678', '#b2a183', '#a3947d', '#baaa8b', '#8b8576', '#b8ab91'];
let exteriorArt;

export function loadExteriorArt() {
  if (!exteriorArt) {
    const sprites = { cottage: 'woodland-cottage', toy: 'toy-shop', cards: 'card-altar', ink: 'ink-pool' };
    exteriorArt = Promise.all(Object.entries(sprites).map(async ([key, file]) => {
      const sprite = new Image();
      sprite.src = `${import.meta.env.BASE_URL}images/overworld/${file}.png`;
      try {
        await sprite.decode();
        return [key, sprite];
      } catch {
        return [key, null];
      }
    })).then(Object.fromEntries);
  }
  return exteriorArt;
}

export function paintLandmark(ctx, sprite, x, baseY, width) {
  const height = Math.round(width * sprite.height / sprite.width);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, Math.round(x - width / 2), Math.round(baseY - height), width, height);
  ctx.restore();
}

function polygon(ctx, fill, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function paintCourtyard(ctx, { x, y, radius }) {
  ctx.save();
  ctx.translate(x, y + 12);
  ctx.scale(2, 2);
  const halfWidth = radius / 2 + 5;
  const halfHeight = radius * .38;

  // Paint the low-res stonework one horizontal row at a time for stepped edges.
  for (let row = -Math.ceil(halfHeight); row <= halfHeight + 5; row += 1) {
    const distance = Math.min(1, Math.abs((row - 4) / (halfHeight + 3)));
    const extent = Math.round(halfWidth * Math.sqrt(1 - distance * distance));
    ctx.fillStyle = row > halfHeight - 4 ? '#665c52' : '#5d644e';
    ctx.fillRect(-extent, row, extent * 2, 1);
  }

  for (let row = -Math.ceil(halfHeight); row <= halfHeight; row += 1) {
    const distance = Math.min(1, Math.abs(row / halfHeight));
    const extent = Math.round(halfWidth * Math.sqrt(1 - distance * distance));
    const seam = Math.floor((row + 55) / 6);
    const stoneRow = (row + 55) % 6;
    const offset = seam % 2 ? 6 : 0;
    for (let column = -extent + 2; column < extent - 1; column += 1) {
      const stoneColumn = Math.floor((column + 84 + offset) / 12);
      const stoneEdge = (column + 84 + offset) % 12;
      const grain = Math.abs((row * 19 ^ column * 53) % 29);
      const slab = Math.abs((seam * 83 ^ stoneColumn * 47) % pavingColors.length);
      if (stoneRow === 0 || stoneEdge === 0) {
        ctx.fillStyle = grain < 5 ? '#6c7352' : '#827360';
      } else if (stoneRow === 1 && stoneEdge > 1 && grain > 4) {
        ctx.fillStyle = '#c8b79a';
      } else {
        ctx.fillStyle = grain < 2 ? '#8e8269' : pavingColors[slab];
      }
      ctx.fillRect(column, row, 1, 1);
    }
  }
  ctx.restore();
}

export function paintHouse(ctx, x, y, cottage) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#42342654';
  ctx.beginPath();
  ctx.ellipse(4, 0, 128, 23, 0, 0, Math.PI * 2);
  ctx.fill();

  if (cottage) {
    paintLandmark(ctx, cottage, 0, 10, 282);
    ctx.restore();
    return;
  }
  ctx.fillStyle = '#cb9566';
  ctx.fillRect(-82, -103, 164, 111);
  ctx.fillStyle = '#f4d6a2';
  ctx.fillRect(-75, -102, 150, 97);
  ctx.fillStyle = '#80544b';
  ctx.fillRect(48, -158, 21, 51);
  polygon(ctx, '#643e40', [[-103, -101], [0, -169], [103, -101], [87, -91], [0, -148], [-87, -91]]);
  polygon(ctx, '#a75749', [[-94, -105], [0, -167], [94, -105], [0, -124]]);
  ctx.fillStyle = '#526c5b';
  ctx.fillRect(-21, -60, 42, 63);
  ctx.fillStyle = '#dbb880';
  ctx.fillRect(-25, 1, 50, 8);
  ctx.fillStyle = '#593f3e';
  for (const left of [-63, 35]) ctx.fillRect(left, -69, 29, 31);
  ctx.fillStyle = '#ffd783';
  for (const left of [-59, 39]) {
    ctx.fillRect(left, -65, 9, 23);
    ctx.fillRect(left + 12, -65, 9, 23);
  }
  ctx.fillRect(10, -26, 4, 4);
  ctx.restore();
}

export function paintMailbox(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(2, 2);
  ctx.fillStyle = '#313d3880';
  ctx.fillRect(-8, 0, 19, 4);
  ctx.fillStyle = '#4c322b';
  ctx.fillRect(-3, -12, 5, 15);
  ctx.fillStyle = '#a6724f';
  ctx.fillRect(-2, -11, 2, 13);
  ctx.fillStyle = '#273834';
  ctx.fillRect(-12, -18, 24, 10);
  ctx.fillRect(-10, -21, 20, 3);
  ctx.fillStyle = '#3d6c63';
  ctx.fillRect(-11, -18, 20, 8);
  ctx.fillStyle = '#7aab90';
  ctx.fillRect(-9, -20, 17, 2);
  ctx.fillStyle = '#243e38';
  ctx.fillRect(-7, -16, 12, 2);
  ctx.fillStyle = '#f3d6a2';
  ctx.fillRect(-6, -16, 9, 1);
  ctx.fillStyle = '#cb654e';
  ctx.fillRect(10, -25, 2, 13);
  ctx.fillRect(10, -25, 7, 4);
  ctx.fillStyle = '#ed9471';
  ctx.fillRect(11, -25, 6, 1);
  ctx.restore();
}

export function paintExhibition(world, room) {
  const canvas = document.createElement('canvas');
  canvas.width = world.width;
  canvas.height = world.height;
  const ctx = canvas.getContext('2d');
  const { left, top, right, bottom } = roomBounds;
  const width = right - left;
  const height = bottom - top;
  const gradient = ctx.createLinearGradient(left, top, right, bottom);
  gradient.addColorStop(0, room.floor[0]);
  gradient.addColorStop(1, room.floor[1]);
  ctx.fillStyle = room.floor[1];
  ctx.fillRect(0, 0, world.width, world.height);
  ctx.fillStyle = gradient;
  ctx.fillRect(left, top, width, height);

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, width, height);
  ctx.clip();
  if (room.kind === 'toy') {
    for (let row = 0; row < height / 54; row += 1) {
      for (let column = 0; column < width / 54; column += 1) {
        ctx.fillStyle = (row + column) % 2 ? '#ff9bb014' : '#ffe0a72d';
        ctx.fillRect(left + column * 54, top + row * 54, 54, 54);
      }
    }
    ctx.fillStyle = '#a45370';
    ctx.fillRect(1090, 660, 220, 470);
    ctx.strokeStyle = '#ffd79c70';
    ctx.strokeRect(1104, 671, 192, 442);
  } else if (room.kind === 'cards') {
    ctx.strokeStyle = '#c19be336';
    for (let x = left; x < right; x += 45) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + height, bottom);
      ctx.moveTo(x, top);
      ctx.lineTo(x - height, bottom);
      ctx.stroke();
    }
    ctx.strokeStyle = '#d3ac6870';
    for (const radius of [98, 127, 138, 210]) {
      ctx.beginPath();
      ctx.arc(1200, 812, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    polygon(ctx, '#a887d263', [[1200, 687], [1270, 812], [1200, 937], [1130, 812]]);
  } else {
    for (let index = 0; index < 30; index += 1) {
      const x = left + (index * 137) % width;
      const y = top + (index * 211) % height;
      ctx.beginPath();
      ctx.ellipse(x, y, 34 + index % 7 * 13, 12 + index % 5 * 14, index, 0, Math.PI * 2);
      ctx.fillStyle = index % 4 === 0 ? '#a0386250' : '#0b0810a0';
      ctx.fill();
    }
    ctx.strokeStyle = '#dc6a8d63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1210, 1100);
    ctx.lineTo(1150, 922);
    ctx.lineTo(1250, 813);
    ctx.lineTo(1192, 644);
    ctx.stroke();
  }
  ctx.restore();

  ctx.lineWidth = 12;
  ctx.strokeStyle = room.accent + '55';
  ctx.strokeRect(left + 5, top + 5, width - 10, height - 10);
  ctx.lineWidth = 2;
  ctx.strokeStyle = room.light + '8c';
  ctx.strokeRect(left + 21, top + 21, width - 42, height - 42);

  room.stations.forEach(({ marker: { x, y } }, index) => {
    const light = ctx.createRadialGradient(x, y - 26, 5, x, y - 26, 108);
    light.addColorStop(0, room.accent + '65');
    light.addColorStop(1, room.accent + '00');
    ctx.fillStyle = light;
    ctx.fillRect(x - 108, y - 134, 216, 216);
    ctx.fillStyle = '#09081180';
    ctx.beginPath();
    ctx.ellipse(x, y - 12, 74, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    if (room.kind === 'toy') {
      ctx.fillStyle = '#53314d';
      ctx.fillRect(x - 61, y - 72, 122, 57);
      for (let piece = 0; piece < 3; piece += 1) {
        ctx.fillStyle = piece % 2 === 0 ? room.light : room.accent;
        ctx.fillRect(x - 45 + piece * 34, y - 88 - 5 * ((piece + index) % 3), 24, 25);
      }
      for (let stripe = 0; stripe < 6; stripe += 1) {
        ctx.fillStyle = stripe % 2 ? '#ae5c7d' : '#ffd2ca';
        ctx.fillRect(x - 60 + stripe * 20, y - 65, 20, 15);
      }
    } else if (room.kind === 'cards') {
      for (let card = -1; card <= 1; card += 1) {
        ctx.save();
        ctx.translate(x + card * 32, y - 60 + Math.abs(card) * 7);
        ctx.rotate(card * 0.18);
        ctx.fillStyle = '#312441';
        ctx.fillRect(-19, -30, 38, 60);
        ctx.strokeStyle = room.light;
        ctx.strokeRect(-19, -30, 38, 60);
        polygon(ctx, room.accent, [[0, -16], [10, 0], [0, 16], [-10, 0]]);
        ctx.restore();
      }
    } else {
      polygon(ctx, '#391d34', [[x - 57, y - 24], [x - 44, y - 61], [x + 40, y - 61], [x + 61, y - 24]]);
      polygon(ctx, room.accent, [[x, y - 114], [x + 23, y - 75], [x + 12, y - 55], [x - 17, y - 53], [x - 27, y - 72]]);
      polygon(ctx, '#883651', [[x, y - 114], [x + 23, y - 75], [x + 12, y - 55], [x - 4, y - 73]]);
    }
    ctx.fillStyle = room.light;
    ctx.fillRect(x - 10, y + 16, 20, 3);
  });
  return canvas;
}
