const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default async function handler(req, res) {
  const { address } = req.query;
  const response = await fetch(`${API_URL}/api/metadata/${address}`);
  const payload = await response.json();
  return res.status(response.status).json(payload);
}
