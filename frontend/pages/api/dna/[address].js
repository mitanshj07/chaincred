const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default async function handler(req, res) {
  const { address } = req.query;
  const response = await fetch(`${API_URL}/api/dna/${address}`);
  const svg = await response.text();
  res.setHeader("Content-Type", "image/svg+xml");
  return res.status(response.status).send(svg);
}
