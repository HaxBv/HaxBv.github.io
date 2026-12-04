const moss = ['#48634e', '#526f53', '#5a7757', '#64815a', '#6e8a60', '#769464', '#819d6b', '#8ba46e'];
const foliage = [
  ['#263e38', '#365849', '#487151', '#578659', '#77985c', '#a2af70'],
  ['#283f3d', '#315750', '#3d6a55', '#528462', '#709b72', '#9eb88a'],
  ['#313e38', '#4b5941', '#657448', '#83884e', '#a09e57', '#c2b56c'],
  ['#263b36', '#345042', '#45664a', '#5a7f50', '#749551', '#99a45f'],
];
export const forestPaletteCount = foliage.length;

const treeSprites = new Map();
const grain = (x, y, seed = 0) => {
  let hash = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1597334677);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
};

const fade = (n) => n * n * (3 - 2 * n);
const mix = (a, b, n) => a + (b - a) * n;
const limit = (n, min, max) => Math.max(min, Math.min(max, n));

function noise(x, y, scale, seed) {
  const cx = Math.floor(x / scale);
  const cy = Math.floor(y / scale);
  const sx = fade(x / scale - cx);
  const sy = fade(y / scale - cy);
  return mix(
    mix(grain(cx, cy, seed), grain(cx + 1, cy, seed), sx),
    mix(grain(cx, cy + 1, seed), grain(cx + 1, cy + 1, seed), sx),
    sy,
  );
}

export function paintGround(ctx, world) {
  for (let y = 0; y < world.height; y += 8) {
    for (let x = 0; x < world.width; x += 8) {
      const meadow = 1 - Math.min(1, Math.hypot((x - 1200) * .8, y - 810) / 1080);
      const shade = noise(x, y, 245, 1) * 4.4 + noise(x, y, 49, 5) * 1.4 + meadow * 2.1;
      const index = limit(Math.floor(shade + grain(x, y, 8) * .5), 0, moss.length - 1);
      ctx.fillStyle = moss[index];
      ctx.fillRect(x, y, 8, 8);
      const speck = grain(x, y, 2);
      if (speck > .81) {
        ctx.fillStyle = speck > .93 ? '#b3bc75' : '#415e47';
        ctx.globalAlpha = .42;
        ctx.fillRect(x + 2, y + 3, speck > .93 ? 3 : 2, 2);
        ctx.globalAlpha = 1;
      }
    }
  }
}

export function paintPaths(ctx, world, paths, pathToSvg) {
  const pixel = 3;
  const road = document.createElement('canvas');
  road.width = Math.ceil(world.width / pixel);
  road.height = Math.ceil(world.height / pixel);
  const surface = road.getContext('2d');
  const shapes = paths.map((path) => new Path2D(pathToSvg(path.points)));
  surface.save();
  surface.scale(1 / pixel, 1 / pixel);
  surface.lineCap = 'round';
  surface.lineJoin = 'round';
  for (const [color, width] of [['#4d5946', 124], ['#8c7c59', 115], ['#a39468', 105], ['#c3ab7a', 91], ['#d2bc8a', 72]]) {
    surface.strokeStyle = color;
    surface.lineWidth = width;
    for (const shape of shapes) surface.stroke(shape);
  }
  surface.restore();

  surface.globalCompositeOperation = 'source-atop';
  for (let y = 0; y < road.height; y += 2) {
    for (let x = 0; x < road.width; x += 3) {
      const value = grain(x, y, 17);
      if (value < .83) continue;
      surface.fillStyle = value > .96 ? '#e1cc9b88' : '#86694b48';
      surface.fillRect(x, y, value > .9 ? 2 : 1, 1);
    }
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(road, 0, 0, road.width * pixel, road.height * pixel);
  ctx.restore();
}

function createTreeSprite(paletteIndex, variant) {
  const size = 52;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = 57;
  const ctx = tile.getContext('2d');
  const colors = foliage[paletteIndex];
  const lobes = variant % 2
    ? [[25, 14, 12, 13], [15, 25, 11, 11], [35, 26, 12, 11], [25, 34, 16, 12]]
    : [[24, 16, 16, 14], [13, 28, 12, 11], [35, 26, 13, 13], [27, 34, 17, 11]];

  for (let y = 45; y < 56; y += 1) {
    const radius = Math.floor(17 * Math.sqrt(1 - ((y - 50) / 5.6) ** 2));
    ctx.fillStyle = '#283a3560';
    ctx.fillRect(27 - radius, y, radius * 2, 1);
  }
  ctx.fillStyle = '#3d3631';
  ctx.fillRect(22, 30, 8, 23);
  ctx.fillRect(19, 50, 13, 3);
  ctx.fillStyle = '#78563d';
  ctx.fillRect(23, 31, 6, 20);
  ctx.fillStyle = '#a07c4c';
  ctx.fillRect(24, 34, 2, 16);
  ctx.fillRect(21, 48, 3, 2);

  for (let y = 0; y < 47; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let leaf = Infinity;
      for (const [cx, cy, rx, ry] of lobes) {
        leaf = Math.min(leaf, ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
      }
      const boundary = 1 + (noise(x, y, 3, variant + 6) - .5) * .25;
      if (leaf > boundary) continue;
      const light = 5.55 - (y / 46) * 4.4 - (x / 52) * 1.22;
      const clusters = noise(x, y, 6, variant + 11) * 2.3 + noise(x, y, 2.5, variant + 16) * .8 - 1.35;
      const fleck = grain(x, y, variant + 24) > .93 ? .8 : 0;
      const level = leaf > boundary - .16 ? Math.max(0, Math.floor(light - 2)) : Math.floor(light + clusters + fleck);
      ctx.fillStyle = colors[limit(level, 0, colors.length - 1)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return tile;
}

export function paintTree(ctx, tree) {
  const variant = Math.floor(grain(tree.seed, tree.palette, 4) * 6);
  const key = tree.palette * 6 + variant;
  if (!treeSprites.has(key)) treeSprites.set(key, createTreeSprite(tree.palette, variant));
  const size = Math.round(107 * tree.scale);
  const height = Math.round(size * 57 / 52);
  ctx.drawImage(treeSprites.get(key), Math.round(tree.x - size / 2), Math.round(tree.y - height * .92), size, height);
}

export function paintShrub(ctx, shrub) {
  const colors = foliage[shrub.palette];
  const scale = shrub.scale * 2;
  ctx.save();
  ctx.translate(Math.round(shrub.x), Math.round(shrub.y));
  ctx.scale(scale, scale);
  for (let y = -12; y < 2; y += 1) {
    for (let x = -13; x <= 13; x += 1) {
      const left = ((x + 5) / 7) ** 2 + ((y + 5) / 5.5) ** 2;
      const right = ((x - 3) / 10) ** 2 + ((y + 4) / 7.2) ** 2;
      const edge = Math.min(left, right);
      if (edge > 1.03) continue;
      ctx.fillStyle = colors[limit(Math.floor(2 - y / 5 - edge + grain(x, y, Math.floor(shrub.x)) * 1.9), 0, 5)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.restore();
}

export function paintUnderstory(ctx, scene) {
  for (const rock of scene.rocks) {
    const { x, y, scale } = rock;
    ctx.fillStyle = '#42584c';
    ctx.fillRect(x - 10 * scale, y - 4 * scale, 22 * scale, 6 * scale);
    ctx.fillStyle = rock.tone > .5 ? '#858c79' : '#939781';
    ctx.fillRect(x - 9 * scale, y - 10 * scale, 18 * scale, 10 * scale);
    ctx.fillStyle = '#b5b69a';
    ctx.fillRect(x - 5 * scale, y - 13 * scale, 10 * scale, 5 * scale);
    ctx.fillStyle = '#61755a';
    ctx.fillRect(x + 4 * scale, y - 7 * scale, 5 * scale, 4 * scale);
  }
  for (const { x, y, scale, tone } of scene.tufts) {
    ctx.fillStyle = tone > .5 ? '#476f4a' : '#5c8251';
    ctx.fillRect(x - 4 * scale, y - 6 * scale, 2 * scale, 7 * scale);
    ctx.fillRect(x, y - 9 * scale, 2 * scale, 10 * scale);
    ctx.fillRect(x + 4 * scale, y - 4 * scale, 2 * scale, 5 * scale);
  }
  for (const { x, y, scale, color } of scene.flowers) {
    ctx.fillStyle = '#45674a';
    ctx.fillRect(x, y - 9 * scale, 2 * scale, 10 * scale);
    ctx.fillRect(x - 3 * scale, y - 4 * scale, 4 * scale, 2 * scale);
    ctx.fillStyle = color;
    ctx.fillRect(x - 3 * scale, y - 11 * scale, 8 * scale, 3 * scale);
    ctx.fillRect(x - 1 * scale, y - 13 * scale, 4 * scale, 7 * scale);
    ctx.fillStyle = '#f2c267';
    ctx.fillRect(x, y - 11 * scale, 2 * scale, 2 * scale);
  }
}

export function paintPond(ctx, pond) {
  const { x, y, radiusX, radiusY, rotation } = pond;
  const pixel = 3;
  const slope = Math.tan(rotation);
  for (let row = -radiusY - 15; row < radiusY + 15; row += pixel) {
    for (let column = -radiusX - 15; column < radiusX + 15; column += pixel) {
      const depth = (column / radiusX) ** 2 + ((row - column * slope) / radiusY) ** 2;
      const edge = 1 + (noise(column, row, 11, 31) - .5) * .14;
      if (depth > edge + .18) continue;
      const pebble = noise(column, row, 8, 31);
      const ripples = Math.sin(row * .24 + noise(column, row, 62, 4) * 11);
      ctx.fillStyle = depth > edge
        ? pebble > .53 ? '#9a9779' : '#647761'
        : depth > edge - .2 ? '#234c4e'
          : ripples > .82 && pebble > .48 ? '#83ac93'
            : pebble > .65 ? '#548d82' : '#3c746e';
      ctx.fillRect(x + column, y + row, pixel, pixel);
    }
  }
  for (const [column, row, size] of [[-42,-25,9], [27,8,8], [56,24,11], [81,-32,6]]) {
    ctx.fillStyle = '#385e4a';
    ctx.fillRect(x + column - size, y + row, size * 2, 4);
    ctx.fillStyle = '#7a9b60';
    ctx.fillRect(x + column - size + 2, y + row - 3, size * 2 - 5, 4);
  }
}
