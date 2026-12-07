// ============================================================================
// MOTOR PROCEDURAL DE TEXTURAS BICOLORES EVA 8MM CNC + BUMP MAP 3D
// ============================================================================
export function paintEvaDualToneCanvases(
  colorCanvas,
  bumpCanvas,
  baseHex = '#C6843E',
  lineHex = '#0D0D10',
  patternId = 'planks'
) {
  const S = colorCanvas.width;
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d') : null;

  // 1. Camada superior escovada do EVA (Cor A)
  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, S, S);

  cCtx.lineWidth = 2;
  for (let x = 2; x < S; x += 6) {
    cCtx.strokeStyle = x % 12 === 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, S);
    cCtx.stroke();
  }

  if (bCtx) {
    bCtx.fillStyle = '#DFDFDF';
    bCtx.fillRect(0, 0, S, S);
    bCtx.lineWidth = 2;
    bCtx.strokeStyle = '#CFCFCF';
    for (let x = 3; x < S; x += 8) {
      bCtx.beginPath();
      ctxMoveLine(bCtx, x, 0, x, S);
      bCtx.stroke();
    }
  }

  const millGroove = (traceFn, grooveWidth = 14) => {
    cCtx.save();
    cCtx.lineCap = 'round';
    cCtx.lineJoin = 'round';
    cCtx.strokeStyle = 'rgba(0, 0, 0, 0.30)';
    cCtx.lineWidth = grooveWidth + 6;
    cCtx.beginPath();
    traceFn(cCtx);
    cCtx.stroke();

    cCtx.strokeStyle = lineHex;
    cCtx.lineWidth = grooveWidth;
    cCtx.beginPath();
    traceFn(cCtx);
    cCtx.stroke();
    cCtx.restore();

    if (bCtx) {
      bCtx.save();
      bCtx.lineCap = 'round';
      bCtx.lineJoin = 'round';
      bCtx.strokeStyle = '#7A7A7A';
      bCtx.lineWidth = grooveWidth + 7;
      bCtx.beginPath();
      traceFn(bCtx);
      bCtx.stroke();

      bCtx.strokeStyle = '#141414';
      bCtx.lineWidth = grooveWidth;
      bCtx.beginPath();
      traceFn(bCtx);
      bCtx.stroke();
      bCtx.restore();
    }
  };

  if (patternId === 'planks') {
    const step = S / 8;
    millGroove((ctx) => {
      for (let x = 0; x <= S; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, S);
      }
    }, 15);
    millGroove((ctx) => {
      for (let x = step * 0.5; x < S; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, S);
      }
    }, 4);
  } else if (patternId === 'chevron') {
    const colW = S / 4;
    const rowH = S / 8;
    millGroove((ctx) => {
      for (let c = 0; c < 4; c++) {
        const x0 = c * colW;
        const xm = x0 + colW * 0.5;
        const x1 = x0 + colW;
        for (let y = -rowH * 2; y <= S + rowH * 2; y += rowH) {
          ctx.moveTo(x0, y + rowH * 0.75);
          ctx.lineTo(xm, y);
          ctx.lineTo(x1, y + rowH * 0.75);
        }
      }
    }, 13);
    millGroove((ctx) => {
      for (let x = 0; x <= S; x += colW) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, S);
      }
    }, 12);
  } else if (patternId === 'diamond') {
    const pitch = S / 8;
    millGroove((ctx) => {
      for (let i = -S; i <= S * 2; i += pitch) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i + S, S);
        ctx.moveTo(i, S);
        ctx.lineTo(i + S, 0);
      }
    }, 13);
  } else if (patternId === 'hex') {
    const tw = S / 4;
    const th = S / 8;
    const a = Math.round(tw * (43 / 256));
    const b = tw * 0.5;
    const c = b + a;
    millGroove((ctx) => {
      for (let tx = -1; tx <= 4; tx++) {
        for (let ty = -1; ty <= 8; ty++) {
          const ox = tx * tw;
          const oy = ty * th;
          ctx.moveTo(ox + a, oy);
          ctx.lineTo(ox + b, oy);
          ctx.lineTo(ox + c, oy + th * 0.5);
          ctx.lineTo(ox + b, oy + th);
          ctx.lineTo(ox + a, oy + th);
          ctx.lineTo(ox, oy + th * 0.5);
          ctx.lineTo(ox + a, oy);
          ctx.moveTo(ox + c, oy + th * 0.5);
          ctx.lineTo(ox + tw, oy + th * 0.5);
        }
      }
    }, 12);
  } else if (patternId === 'blocks') {
    const pw = S / 2;
    const ph = S / 4;
    const drawChamferRect = (ctx, x, y, w, h, ch) => {
      ctx.moveTo(x + ch, y);
      ctx.lineTo(x + w - ch, y);
      ctx.lineTo(x + w, y + ch);
      ctx.lineTo(x + w, y + h - ch);
      ctx.lineTo(x + w - ch, y + h);
      ctx.lineTo(x + ch, y + h);
      ctx.lineTo(x, y + h - ch);
      ctx.lineTo(x, y + ch);
      ctx.closePath();
    };
    millGroove((ctx) => {
      for (let col = 0; col < 2; col++) {
        const yShift = col === 1 ? ph * 0.5 : 0;
        for (let row = -1; row <= 4; row++) {
          const rx = col * pw + 18;
          const ry = row * ph + yShift + 14;
          drawChamferRect(ctx, rx, ry, pw - 36, ph - 28, 22);
        }
      }
    }, 15);
    millGroove((ctx) => {
      for (let col = 0; col < 2; col++) {
        const yShift = col === 1 ? ph * 0.5 : 0;
        for (let row = -1; row <= 4; row++) {
          const rx = col * pw + 44;
          const ry = row * ph + yShift + 38;
          const rw = pw - 88;
          const rh = ph - 76;
          drawChamferRect(ctx, rx, ry, rw, rh, 12);
          for (let k = 1; k <= 3; k++) {
            const lx = rx + (rw * k) / 4;
            ctx.moveTo(lx, ry + 14);
            ctx.lineTo(lx, ry + rh - 14);
          }
        }
      }
    }, 7);
  }
}

function ctxMoveLine(ctx, x1, y1, x2, y2) {
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
}
