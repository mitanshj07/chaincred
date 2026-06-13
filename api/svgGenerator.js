function seededRandom(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return function random() {
    h ^= h << 13;
    h ^= h >> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function scoreColor(score) {
  if (score >= 95) return "#D85A30";
  if (score >= 80) return "#EF9F27";
  if (score >= 60) return "#7F77DD";
  if (score >= 40) return "#1D9E75";
  if (score >= 20) return "#378ADD";
  return "#888780";
}

function visibleAccent(address) {
  const raw = address.toLowerCase().replace(/^0x/, "").slice(0, 6).padEnd(6, "8");
  const channels = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16));
  const boosted = channels.map((channel) => Math.max(90, Math.min(235, channel)));
  return `#${boosted.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function pathFromPoints(points) {
  if (!points.length) return "";
  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const point = points[i];
    const midY = (previous.y + point.y) / 2;
    path += ` C ${previous.x.toFixed(2)} ${midY.toFixed(2)}, ${point.x.toFixed(2)} ${midY.toFixed(2)}, ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }
  return path;
}

function shortAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function generateDNA(address, scores) {
  const rand = seededRandom(address.toLowerCase());
  const primaryColor = scoreColor(scores.overallScore || 0);
  const secondaryColor = `${primaryColor}aa`;
  const accentColor = visibleAccent(address);
  const dimensionScores = [
    scores.defiScore || 0,
    scores.builderScore || 0,
    scores.daoScore || 0,
    scores.holderScore || 0,
    scores.longevityScore || 0
  ];
  const dimensionColors = ["#378ADD", "#D85A30", "#7F77DD", "#1D9E75", "#EF9F27"];
  const labels = [
    ["DeFi", scores.defiScore || 0, 80],
    ["Builder", scores.builderScore || 0, 176],
    ["DAO", scores.daoScore || 0, 272],
    ["Holder", scores.holderScore || 0, 368],
    ["Age", scores.longevityScore || 0, 464]
  ];

  const leftPoints = [];
  const rightPoints = [];
  const rungs = [];
  const amplitude = 80 + ((scores.overallScore || 0) / 100) * 40;

  for (let i = 0; i < 20; i++) {
    const phase = (i / 20) * Math.PI * 4;
    const nodeIndex = i % 5;
    const nodeScore = dimensionScores[nodeIndex];
    const leftX = 200 - Math.sin(phase) * amplitude;
    const rightX = 200 + Math.sin(phase) * amplitude;
    const y = 40 + i * 24;
    const nodeRadius = 4 + (nodeScore / 100) * 8;
    const color = dimensionColors[nodeIndex];

    leftPoints.push({ x: leftX, y });
    rightPoints.push({ x: rightX, y });
    rungs.push(`
      <line x1="${leftX.toFixed(2)}" y1="${y}" x2="${rightX.toFixed(2)}" y2="${y}" stroke="${color}" stroke-width="1.5" opacity="0.4"/>
      <circle cx="${leftX.toFixed(2)}" cy="${y}" r="${nodeRadius.toFixed(2)}" fill="${color}" opacity="0.9"/>
      <circle cx="${rightX.toFixed(2)}" cy="${y}" r="${nodeRadius.toFixed(2)}" fill="${color}" opacity="0.9"/>
      <circle cx="${leftX.toFixed(2)}" cy="${y}" r="${(nodeRadius * 0.4).toFixed(2)}" fill="white" opacity="0.6"/>
      <circle cx="${rightX.toFixed(2)}" cy="${y}" r="${(nodeRadius * 0.4).toFixed(2)}" fill="white" opacity="0.6"/>`);
  }

  const particles = Array.from({ length: 15 }, () => {
    const x = rand() * 400;
    const y = rand() * 600;
    const r = 1 + rand() * 2;
    const opacity = 0.1 + rand() * 0.3;
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r.toFixed(2)}" fill="${accentColor}" opacity="${opacity.toFixed(2)}"/>`;
  }).join("\n");

  const circumference = 377;
  const dash = ((scores.overallScore || 0) / 100) * circumference;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" role="img" aria-label="ChainCred DNA reputation visual">
  <rect width="400" height="600" fill="#0a0a0f"/>
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${primaryColor}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${primaryColor}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="200" cy="300" r="168" fill="url(#coreGlow)"/>
  ${particles}
  <text x="200" y="22" text-anchor="middle" font-size="11" fill="#444441" letter-spacing="4" font-family="monospace">CHAINCRED</text>
  <circle cx="200" cy="300" r="60" fill="none" stroke="${primaryColor}" stroke-width="0.5" opacity="0.15"/>
  <circle cx="200" cy="300" r="60" fill="none" stroke="${primaryColor}" stroke-width="2" opacity="0.4" stroke-dasharray="${dash.toFixed(2)} ${circumference}" transform="rotate(-90 200 300)"/>
  <text x="200" y="296" text-anchor="middle" font-size="22" font-weight="bold" fill="${primaryColor}" font-family="monospace">${scores.overallScore || 0}</text>
  <text x="200" y="314" text-anchor="middle" font-size="9" fill="#888780" font-family="monospace" letter-spacing="2">${escapeXml((scores.tierLabel || "Genesis").toUpperCase())}</text>
  <path d="${pathFromPoints(leftPoints)}" stroke="${primaryColor}" stroke-width="2" fill="none" opacity="0.65" filter="url(#glow)"/>
  <path d="${pathFromPoints(rightPoints)}" stroke="${secondaryColor}" stroke-width="2" fill="none" opacity="0.65" filter="url(#glow)"/>
  ${rungs.join("\n")}
  ${labels.map(([label, value, y]) => `<text x="314" y="${y}" font-size="10" fill="#888780" font-family="monospace">${label} ${value}/100</text>`).join("\n")}
  <text x="200" y="590" text-anchor="middle" font-size="9" fill="#444441" font-family="monospace">${escapeXml(shortAddress(address))}</text>
</svg>`;
}

module.exports = {
  generateDNA,
  seededRandom
};
