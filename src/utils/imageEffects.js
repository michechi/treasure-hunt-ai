export function createMysticalImage(originalDataUrl, oracleText, clueText) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const W = img.width, H = img.height;
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      // Purple tint
      ctx.globalCompositeOperation = "multiply";
      const g1 = ctx.createLinearGradient(0, 0, W, H);
      g1.addColorStop(0, "rgba(80,40,120,0.45)");
      g1.addColorStop(0.5, "rgba(30,60,120,0.35)");
      g1.addColorStop(1, "rgba(100,30,80,0.45)");
      ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";

      // Vignette
      const g2 = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.75);
      g2.addColorStop(0, "rgba(0,0,0,0)"); g2.addColorStop(1, "rgba(0,0,0,0.6)");
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

      // Rune circles
      ctx.strokeStyle = "rgba(200,160,255,0.15)"; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const cx = W * (0.2 + Math.random() * 0.6), cy = H * (0.15 + Math.random() * 0.5), r = 30 + Math.random() * 50;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        for (let j = 0; j < 6; j++) {
          const a = (j * Math.PI * 2) / 6 - Math.PI / 2;
          j === 0 ? ctx.moveTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6) : ctx.lineTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6);
        }
        ctx.closePath(); ctx.stroke();
      }

      // Particles
      for (let i = 0; i < 20; i++) {
        const px = Math.random() * W, py = Math.random() * H * 0.65, pr = 1 + Math.random() * 3;
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr * 3);
        pg.addColorStop(0, "rgba(200,180,255,0.6)"); pg.addColorStop(1, "rgba(200,180,255,0)");
        ctx.fillStyle = pg; ctx.fillRect(px - pr * 3, py - pr * 3, pr * 6, pr * 6);
      }

      // Bottom panel
      const panelH = H * 0.32, panelY = H - panelH;
      const g3 = ctx.createLinearGradient(0, panelY - 20, 0, H);
      g3.addColorStop(0, "rgba(10,5,20,0)"); g3.addColorStop(0.15, "rgba(10,5,20,0.75)"); g3.addColorStop(1, "rgba(10,5,20,0.92)");
      ctx.fillStyle = g3; ctx.fillRect(0, panelY - 20, W, panelH + 20);

      ctx.strokeStyle = "rgba(200,160,255,0.4)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(W * 0.1, panelY + 8); ctx.lineTo(W * 0.9, panelY + 8); ctx.stroke();

      const fs1 = Math.max(12, Math.min(16, W / 30));
      ctx.font = `bold ${fs1}px sans-serif`; ctx.fillStyle = "rgba(180,140,255,0.9)"; ctx.textAlign = "center";
      ctx.fillText("🔮 L'ORACOLO RIVELA", W / 2, panelY + 28);

      const fs2 = Math.max(13, Math.min(20, W / 22));
      ctx.font = `italic ${fs2}px sans-serif`; ctx.fillStyle = "rgba(255,240,210,0.95)";
      ctx.shadowColor = "rgba(200,160,255,0.5)"; ctx.shadowBlur = 12;
      const maxLW = W * 0.8, words = clueText.split(" "), lines = [];
      let cur = "";
      for (const w of words) {
        const test = cur ? cur + " " + w : w;
        if (ctx.measureText(test).width > maxLW) { lines.push(cur); cur = w; } else cur = test;
      }
      if (cur) lines.push(cur);
      const lh = fs2 * 1.45, textY = panelY + 48;
      lines.forEach((l, i) => ctx.fillText(l, W / 2, textY + i * lh));
      ctx.shadowBlur = 0;

      const fs3 = Math.max(9, Math.min(12, W / 40));
      ctx.font = `${fs3}px sans-serif`; ctx.fillStyle = "rgba(160,140,200,0.7)";
      const short = (oracleText || "").replace(/★.*?★/g, "").trim().slice(0, 80);
      ctx.fillText(short + (short.length >= 80 ? "..." : ""), W / 2, H - 10);

      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.src = originalDataUrl;
  });
}

export function resizeImage(file, maxDim = 1024) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width: w, height: h } = img;
      if (w > maxDim || h > maxDim) { const r = Math.min(maxDim / w, maxDim / h); w = Math.round(w * r); h = Math.round(h * r); }
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      resolve({ dataUrl: c.toDataURL("image/jpeg", 0.8), width: w, height: h });
    };
    img.src = URL.createObjectURL(file);
  });
}
