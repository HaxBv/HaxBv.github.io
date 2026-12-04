export const roomBounds = { left: 660, top: 430, right: 1740, bottom: 1120 };

function polygon(ctx, fill, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function paintHouse(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#76533a46';
  ctx.beginPath();
  ctx.ellipse(0, 6, 112, 28, 0, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.fillStyle = '#74513e';
  ctx.fillRect(x - 4, y - 23, 8, 28);
  ctx.fillStyle = '#476d62';
  ctx.beginPath();
  ctx.roundRect(x - 23, y - 43, 46, 25, [12, 12, 3, 3]);
  ctx.fill();
  ctx.fillStyle = '#f3d6a2';
  ctx.fillRect(x - 12, y - 34, 24, 3);
  ctx.fillStyle = '#c86154';
  ctx.fillRect(x + 18, y - 49, 5, 18);
  ctx.fillRect(x + 18, y - 49, 13, 6);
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
