const colors = {
  outline: '#36282e',
  deep: '#873d36',
  ginger: '#c36137',
  orange: '#e78346',
  gold: '#f2aa5f',
  cream: '#ffe6b7',
  creamShade: '#d6ae89',
  red: '#d8444b',
  darkRed: '#8b283a',
  lightRed: '#ff7a65',
};

function pixels(ctx, color, vertices) {
  const top = Math.min(...vertices.map(([, y]) => y));
  const bottom = Math.max(...vertices.map(([, y]) => y));
  ctx.fillStyle = color;
  for (let row = top; row < bottom; row += 1) {
    const sample = row + .5;
    const edges = [];
    vertices.forEach(([x, y], index) => {
      const [nextX, nextY] = vertices[(index + 1) % vertices.length];
      if ((y <= sample && nextY > sample) || (nextY <= sample && y > sample)) {
        edges.push(x + (nextX - x) * (sample - y) / (nextY - y));
      }
    });
    edges.sort((a, b) => a - b);
    for (let index = 0; index + 1 < edges.length; index += 2) {
      const start = Math.round(edges[index]);
      ctx.fillRect(start, row, Math.round(edges[index + 1]) - start, 1);
    }
  }
}

function box(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function paintTail(ctx, sway) {
  ctx.save();
  ctx.translate(0, sway);
  pixels(ctx, colors.outline, [[-5,-17],[-15,-15],[-24,-21],[-32,-26],[-39,-25],[-42,-29],[-43,-20],[-46,-21],[-44,-12],[-38,-5],[-30,-2],[-21,-3],[-10,-7],[-4,-11]]);
  pixels(ctx, colors.ginger, [[-6,-16],[-15,-13],[-25,-20],[-32,-24],[-38,-23],[-41,-26],[-41,-19],[-44,-19],[-42,-12],[-36,-6],[-29,-4],[-20,-5],[-10,-8],[-6,-12]]);
  pixels(ctx, colors.orange, [[-38,-23],[-32,-24],[-26,-21],[-16,-14],[-10,-13],[-16,-8],[-26,-8],[-32,-11],[-35,-15]]);
  pixels(ctx, colors.creamShade, [[-41,-26],[-41,-19],[-44,-19],[-42,-12],[-36,-6],[-29,-4],[-33,-9],[-28,-9],[-35,-15],[-31,-16],[-37,-20],[-37,-23]]);
  pixels(ctx, colors.cream, [[-41,-25],[-41,-19],[-44,-19],[-42,-14],[-39,-11],[-34,-9],[-36,-13],[-32,-13],[-36,-17],[-34,-18],[-39,-21]]);
  pixels(ctx, colors.gold, [[-32,-22],[-27,-21],[-21,-17],[-15,-15],[-18,-14],[-24,-16],[-29,-18]]);
  box(ctx, colors.deep, -24, -10, 5, 1);
  box(ctx, colors.ginger, -29, -13, 4, 1);
  ctx.restore();
}

function paintLeg(ctx, x, y, light) {
  pixels(ctx, colors.outline, [[x,y],[x+5,y],[x+5,-3],[x+8,-2],[x+8,1],[x,1]]);
  box(ctx, light ? colors.ginger : colors.deep, x + 1, y + 1, 3, -y - 3);
  box(ctx, '#704439', x + 1, -2, 6, 2);
}

function paintBody(ctx, seated, stride) {
  if (!seated) paintLeg(ctx, 2 + stride, -12, false);
  pixels(ctx, colors.outline, [[-9,-20],[-4,-24],[6,-23],[11,-18],[12,-8],[8,-4],[-7,-4],[-11,-8],[-12,-15]]);
  pixels(ctx, colors.ginger, [[-9,-19],[-3,-22],[6,-22],[10,-17],[10,-9],[7,-6],[-7,-6],[-10,-9],[-10,-15]]);
  pixels(ctx, colors.orange, [[-8,-18],[-3,-21],[2,-19],[1,-13],[-3,-10],[-9,-12]]);
  pixels(ctx, colors.creamShade, [[3,-21],[8,-20],[10,-17],[9,-13],[8,-12],[10,-12],[6,-8],[2,-9],[3,-12],[1,-11],[2,-16]]);
  pixels(ctx, colors.cream, [[4,-19],[8,-19],[9,-16],[7,-13],[7,-11],[5,-12],[6,-14],[3,-13]]);
  box(ctx, '#593d34', -8, -16, 2, 9);
  box(ctx, '#634236', -10, -14, 6, 6);
  box(ctx, '#9a6840', -10, -14, 5, 4);
  box(ctx, '#d09c61', -9, -13, 3, 1);
  if (seated) {
    pixels(ctx, colors.outline, [[-9,-10],[-4,-12],[1,-10],[4,-6],[10,-5],[11,-2],[8,0],[-9,0],[-12,-4]]);
    pixels(ctx, colors.ginger, [[-9,-9],[-5,-10],[-1,-9],[1,-6],[8,-4],[9,-2],[6,-1],[-8,-1],[-10,-4]]);
    box(ctx, colors.orange, -5, -5, 5, 2);
    box(ctx, '#ef9a57', 4, -3, 4, 1);
  } else {
    paintLeg(ctx, -7 - stride, -8, true);
  }
}

function paintBandana(ctx) {
  pixels(ctx, colors.darkRed, [[-1,-25],[-9,-26],[-14,-23],[-19,-23],[-22,-17],[-15,-18],[-10,-21],[-8,-19],[0,-22],[8,-17],[12,-21],[8,-25]]);
  pixels(ctx, colors.red, [[-2,-25],[-9,-25],[-14,-22],[-19,-21],[-20,-18],[-15,-19],[-10,-23],[-8,-21],[0,-23],[9,-19],[10,-21],[7,-24]]);
  box(ctx, colors.lightRed, -8, -24, 3, 1);
  box(ctx, colors.lightRed, 3, -23, 4, 1);
}

function paintHead(ctx, eyesClosed) {
  pixels(ctx, colors.outline, [[-4,1],[-7,-8],[-8,-16],[-1,-13],[3,-10],[8,-10],[13,-16],[16,-15],[17,-7],[20,-2],[21,2],[25,4],[24,8],[19,12],[11,13],[2,11],[-4,8],[-2,6],[-6,5]]);
  pixels(ctx, colors.deep, [[-5,-7],[-6,-14],[-2,-12],[2,-9],[-1,-5],[-4,-4]]);
  pixels(ctx, colors.ginger, [[8,-8],[13,-14],[15,-14],[16,-8],[14,-5]]);
  pixels(ctx, '#e38b78', [[12,-10],[14,-12],[15,-7],[13,-6]]);
  pixels(ctx, colors.orange, [[-4,-6],[0,-9],[7,-10],[13,-8],[17,-5],[19,0],[19,5],[11,8],[2,8],[-4,4]]);
  pixels(ctx, colors.gold, [[0,-8],[6,-9],[12,-8],[15,-6],[13,-4],[8,-6],[1,-5],[-2,-4]]);
  pixels(ctx, colors.creamShade, [[-3,1],[2,3],[8,2],[15,0],[19,2],[24,4],[23,8],[18,11],[10,12],[2,10],[3,8],[-2,8],[0,6],[-4,5]]);
  pixels(ctx, colors.cream, [[-2,2],[5,4],[10,2],[16,1],[22,4],[23,6],[19,8],[12,9],[5,8],[6,7],[0,7]]);
  box(ctx, colors.outline, 22, 3, 3, 3);
  box(ctx, '#86524a', 22, 3, 2, 1);
  box(ctx, '#de967b', 2, 4, 3, 1);
  if (eyesClosed) {
    box(ctx, '#453038', 9, 0, 4, 1);
    box(ctx, '#453038', 8, -1, 1, 1);
  } else {
    box(ctx, '#3b2930', 9, -3, 3, 4);
    box(ctx, '#fff2d0', 9, -3, 1, 1);
  }
}

export function drawFox(ctx, player, time, reduced, resting = null) {
  const walk = player.moving && !reduced ? Math.sin(player.walkPhase) : 0;
  const swing = reduced ? 0 : Math.round(Math.sin(time / 340 + (player.walkPhase || 0) * .35));
  const sleep = resting?.sleep ?? 0;
  const breath = reduced || !resting ? 0 : Math.sin(time / (sleep > .5 ? 900 : 650)) * .018;
  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(player.y));
  ctx.scale(player.facingX < 0 ? -2 : 2, 2);
  pixels(ctx, '#253d38aa', [[-18,1],[-12,-3],[12,-3],[17,-1],[16,3],[11,5],[-12,5]]);
  paintTail(ctx, Math.round(swing * (1 - sleep)));

  ctx.save();
  ctx.translate(0, resting ? 0 : -Math.round(Math.abs(walk) * 2));
  ctx.scale(1 + sleep * .1, 1 - sleep * .33 + breath);
  paintBody(ctx, Boolean(resting), Math.round(walk * 2));
  paintBandana(ctx);
  ctx.translate(1 + Math.round(5 * sleep), -29 + Math.round(8 * sleep));
  const gaze = resting?.gaze ?? 1;
  ctx.scale(Math.abs(gaze) < .2 ? Math.sign(gaze || 1) * .2 : gaze, 1);
  paintHead(ctx, sleep > .56 || resting?.blink);
  ctx.restore();
  ctx.restore();
}
