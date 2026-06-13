const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://chaincred-api.vercel.app";

function escapeSvg(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[char]));
}

function colorFor(score) {
  if (score >= 80) return "#EF9F27";
  if (score >= 60) return "#7F77DD";
  if (score >= 40) return "#1D9E75";
  if (score >= 20) return "#378ADD";
  return "#888780";
}

export default async function handler(req, res) {
  const { address } = req.query;
  let score = "--";
  let tier = "ChainCred";
  let color = "#888780";

  try {
    const response = await fetch(`${API_URL}/api/score/${address}`);
    if (response.ok) {
      const payload = await response.json();
      score = payload.scores.overallScore;
      tier = payload.scores.tierLabel;
      color = colorFor(score);
    }
  } catch {
    // Keep the badge embeddable even when the live API is temporarily unavailable.
  }

  const label = "ChainCred";
  const value = `${score} ${tier}`;
  const leftWidth = 88;
  const rightWidth = Math.max(82, String(value).length * 8 + 22);
  const width = leftWidth + rightWidth;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28" role="img" aria-label="${escapeSvg(label)}: ${escapeSvg(value)}">
    <linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-opacity=".04"/></linearGradient>
    <rect width="${width}" height="28" rx="4" fill="#0a0a0f"/>
    <rect width="${leftWidth}" height="28" rx="4" fill="#15151c"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="28" rx="4" fill="${color}"/>
    <rect width="${width}" height="28" rx="4" fill="url(#s)"/>
    <text x="44" y="18" text-anchor="middle" fill="#f6f4eb" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="700">${label}</text>
    <text x="${leftWidth + rightWidth / 2}" y="18" text-anchor="middle" fill="#0a0a0f" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="700">${escapeSvg(value)}</text>
  </svg>`;

  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=600");
  res.status(200).send(svg);
}
