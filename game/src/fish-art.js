// Drawing each of the 18 species so it looks like itself: body plan (slim,
// deep, round, long, eel), tail and fin shapes, and its markings — bars,
// spots, patches, whiskers, a lantern, a glow. Pure canvas paths, no images.

const BODY = {
  slim:  { h: 0.30, tail: 0.34, fin: 0.20 },
  deep:  { h: 0.52, tail: 0.30, fin: 0.30 },
  round: { h: 0.44, tail: 0.28, fin: 0.24 },
  long:  { h: 0.26, tail: 0.26, fin: 0.16 },
  eel:   { h: 0.17, tail: 0.16, fin: 0.10 },
};

/** Draw `species` centred at (x, y), `length` px nose-to-tail, facing `dir` (+1 right). */
export function drawSpeciesFish(ctx, species, x, y, length, dir, bend = 0) {
  const plan = BODY[species.shape] || BODY.slim;
  const h = length * plan.h;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(bend);

  if (species.mark === 'glow' || species.mark === 'lantern') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, length * 0.75);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, length * 0.75, 0, Math.PI * 2); ctx.fill();
  }

  // Tail fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.36, 0);
  ctx.lineTo(-length * (0.36 + plan.tail), -h * 0.85);
  ctx.quadraticCurveTo(-length * 0.44, 0, -length * (0.36 + plan.tail), h * 0.85);
  ctx.closePath(); ctx.fill();

  // Body: a pointed ellipse, fuller at the head.
  const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(length * 0.5, 0);
  ctx.bezierCurveTo(length * 0.28, -h * 0.62, -length * 0.2, -h * 0.55, -length * 0.42, 0);
  ctx.bezierCurveTo(-length * 0.2, h * 0.55, length * 0.28, h * 0.62, length * 0.5, 0);
  ctx.fill();

  // Markings, clipped to the body.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.55;
  if (species.mark === 'bars' || species.mark === 'bands') {
    for (let i = 0; i < 5; i += 1) ctx.fillRect(length * (0.3 - i * 0.16), -h / 2, length * 0.055, h);
  } else if (species.mark === 'stripe') {
    ctx.fillRect(-length * 0.45, -h * 0.09, length * 0.95, h * 0.18);
  } else if (species.mark === 'spots') {
    for (let i = 0; i < 14; i += 1) {
      const px = length * (0.36 - (i % 7) * 0.12);
      const py = ((i * 37) % 10 - 5) * h * 0.07;
      ctx.beginPath(); ctx.arc(px, py, length * 0.022, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.mark === 'patches') {
    ctx.fillStyle = '#d96c3f'; ctx.globalAlpha = 0.85;
    for (const [px, py, r] of [[0.24, -0.14, 0.13], [-0.05, 0.1, 0.16], [-0.28, -0.08, 0.11]]) {
      ctx.beginPath(); ctx.ellipse(length * px, h * py, length * r, h * r * 1.4, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.mark === 'plates') {
    ctx.globalAlpha = 0.8; ctx.fillStyle = '#e8e4d2';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(length * (0.32 - i * 0.13), -h * 0.3);
      ctx.lineTo(length * (0.38 - i * 0.13), 0);
      ctx.lineTo(length * (0.32 - i * 0.13), h * 0.3);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;

  // Dorsal + pectoral fins.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(length * 0.08, -h * 0.42);
  ctx.quadraticCurveTo(-length * 0.08, -h * (0.42 + plan.fin * 1.6), -length * 0.26, -h * 0.34);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(length * 0.16, h * 0.18);
  ctx.quadraticCurveTo(length * 0.02, h * 0.62, -length * 0.1, h * 0.3);
  ctx.closePath(); ctx.fill();

  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(20,40,50,0.45)';
  ctx.lineWidth = Math.max(1.5, length * 0.012);
  ctx.beginPath(); ctx.arc(length * 0.26, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#10222c';
  ctx.beginPath(); ctx.arc(length * 0.36, -h * 0.14, Math.max(2, length * 0.032), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(length * 0.37, -h * 0.17, Math.max(1, length * 0.012), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,0.6)';
  ctx.beginPath(); ctx.arc(length * 0.47, h * 0.05, length * 0.045, 0.4, 2.4); ctx.stroke();

  if (species.mark === 'whiskers') {
    ctx.strokeStyle = species.belly; ctx.lineWidth = Math.max(1.5, length * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(length * 0.48, h * 0.1 * s);
      ctx.quadraticCurveTo(length * 0.66, h * 0.34 * s, length * 0.6, h * 0.62 * s);
      ctx.stroke();
    }
  }
  if (species.mark === 'lantern') {
    ctx.strokeStyle = species.fin; ctx.lineWidth = Math.max(2, length * 0.02);
    ctx.beginPath();
    ctx.moveTo(length * 0.3, -h * 0.4);
    ctx.quadraticCurveTo(length * 0.52, -h * 0.95, length * 0.66, -h * 0.62);
    ctx.stroke();
    const lamp = ctx.createRadialGradient(length * 0.66, -h * 0.6, 1, length * 0.66, -h * 0.6, length * 0.16);
    lamp.addColorStop(0, '#fff6cf'); lamp.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = lamp;
    ctx.beginPath(); ctx.arc(length * 0.66, -h * 0.6, length * 0.16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** A dark underwater silhouette of a species, for the fish you have not caught yet. */
export function drawShadowFish(ctx, species, x, y, length, dir, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const ghost = { ...species, body: '#0d2c3d', belly: '#0d2c3d', fin: '#0d2c3d', mark: 'none' };
  drawSpeciesFish(ctx, ghost, x, y, length, dir);
  ctx.restore();
}
