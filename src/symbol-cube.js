// The incoming points are the existing four-circle mask, in its original order.
// A single reversible progress value controls shape, colour, assembly and depth.
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const colours = [[192, 40, 35], [32, 93, 171], [232, 186, 35], [44, 133, 76]];
function outline(ctx, cx, cy, radius, shape) {
  // Continuous superellipse: exact circle at zero, restrained rounded square at one.
  const power = 2 / (2 + shape * 10);
  ctx.beginPath();
  for (let k = 0; k <= 96; k++) {
    const a = k / 96 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = cx + radius * Math.sign(c) * Math.abs(c) ** power;
    const y = cy + radius * Math.sign(s) * Math.abs(s) ** power;
    ctx[k ? 'lineTo' : 'moveTo'](x, y);
  }
  ctx.closePath();
}
export function drawCube(ctx, progress, points, count, spacing) {
  const shape = ease((progress - .125) / .375);
  const assembly = ease((progress - .5) / .25);
  const depth = ease((progress - .75) / .25);
  const solid = ease((progress - .125) / .3);
  const colour = ease((progress - .125) / .45);
  const offset = 72 - 13 * assembly, radius = 61 + 4 * shape - 10 * assembly;
  ctx.clearRect(0, 0, 720, 440);
  ctx.save();
  // Shallow extrusion and a short, quiet angle reveal; front remains readable.
  const angle = Math.sin(depth * Math.PI) * .025;
  ctx.translate(360, 220); ctx.transform(1, angle, -angle, 1, 0, 0);
  ctx.translate(-360, -220);
  if (assembly > 0) {
    ctx.save(); ctx.globalAlpha = assembly;
    ctx.shadowColor = `rgba(0,0,0,${.32 * depth})`;
    ctx.shadowBlur = 15 * depth; ctx.shadowOffsetY = 9 * depth;
    ctx.fillStyle = '#171819';
    ctx.beginPath(); ctx.roundRect(238, 98, 244 + 8 * depth, 244 + 10 * depth, 13); ctx.fill();
    ctx.shadowColor = 'transparent';
    const base = ctx.createLinearGradient(238, 98, 488, 355);
    base.addColorStop(0, '#353638'); base.addColorStop(.5, '#161718'); base.addColorStop(1, '#090a0b');
    ctx.fillStyle = base; ctx.beginPath(); ctx.roundRect(238, 98, 244, 244, 12); ctx.fill(); ctx.restore();
  }
  for (let n = 0; n < 4; n++) {
    const sx = n % 2 ? 1 : -1, sy = n > 1 ? 1 : -1;
    const cx = 360 + sx * offset, cy = 220 + sy * offset;
    const rgb = colours[n].map((c,k) => Math.round([246,242,231][k] + (c - [246,242,231][k]) * colour));
    ctx.save(); ctx.globalAlpha = solid;
    outline(ctx, cx, cy, radius, shape);
    const material = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    material.addColorStop(0, `rgb(${rgb.map(c=>Math.min(255,c+12*depth)).join(',')})`);
    material.addColorStop(.55, `rgb(${rgb.join(',')})`);
    material.addColorStop(1, `rgb(${rgb.map(c=>Math.max(0,c-17*depth)).join(',')})`);
    ctx.fillStyle = material; ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${.13*depth})`; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
  // Retain the exact incoming dot field and deform its own coordinates, rather
  // than swapping it for four unrelated objects or a static image.
  ctx.globalAlpha = 1 - solid;
  for (let i = 0; i < count; i++) {
    const [x,y] = points[Math.floor(i * points.length / count)];
    const sx = x < 360 ? -1 : 1, sy = y < 220 ? -1 : 1;
    const dx = (x - 360 - sx * 72) / 61, dy = (y - 220 - sy * 72) / 61;
    const a = Math.atan2(dy,dx), r = Math.hypot(dx,dy), power=2/(2+shape*10);
    const nx = Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**power*r;
    const ny = Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**power*r;
    const rgb = colours[(sy > 0 ? 2 : 0) + (sx > 0 ? 1 : 0)].map((c,k)=>Math.round([246,242,231][k]+(c-[246,242,231][k])*colour));
    ctx.fillStyle = `rgb(${rgb.join(',')})`; ctx.beginPath();
    ctx.arc(360+sx*offset+nx*radius,220+sy*offset+ny*radius,spacing*.28,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
