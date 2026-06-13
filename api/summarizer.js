const Groq = require("groq-sdk");
const { get, set } = require("./cache");

function shortAddress(address = "") {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function fallbackSummary(address, scores, walletData) {
  const activity = walletData.totalTxCount
    ? `${walletData.totalTxCount} transactions across ${walletData.uniqueContractsCalled} contracts`
    : "little public activity so far";
  const age = walletData.walletAgeInDays
    ? `${walletData.walletAgeInDays} days of wallet history`
    : "a fresh on-chain footprint";
  return `${shortAddress(address)} is a ${scores.tierLabel.toLowerCase()}-tier wallet with ${activity}, ${age}, and a ${scores.overallScore}/100 ChainCred score.`;
}

async function generateSummary(address, scores, walletData) {
  const cacheKey = `summary:${address.toLowerCase()}:${scores.overallScore}:${walletData.totalTxCount}`;
  const cached = get(cacheKey);
  if (cached) return cached;

  if (!process.env.GROQ_API_KEY) {
    const summary = {
      summary: fallbackSummary(address, scores, walletData),
      provider: "fallback",
      cached: false
    };
    set(cacheKey, summary, 24 * 60 * 60 * 1000);
    return summary;
  }

  try {
    const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",
      max_tokens: 80,
      temperature: 0.35,
      messages: [
        {
          role: "system",
          content: "Write one concise, credible on-chain reputation summary. No hype, no markdown, no financial advice."
        },
        {
          role: "user",
          content: JSON.stringify({
            address,
            scores,
            walletData: {
              totalTxCount: walletData.totalTxCount,
              uniqueContractsCalled: walletData.uniqueContractsCalled,
              contractsDeployed: walletData.contractsDeployed,
              uniqueTokensHeld: walletData.uniqueTokensHeld,
              nftCount: walletData.nftCount,
              walletAgeInDays: walletData.walletAgeInDays
            }
          })
        }
      ]
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    const summary = {
      summary: text || fallbackSummary(address, scores, walletData),
      provider: text ? "groq" : "fallback",
      cached: false
    };
    set(cacheKey, summary, 24 * 60 * 60 * 1000);
    return summary;
  } catch (error) {
    console.warn("[Summary] Groq failed:", error.message);
    const summary = {
      summary: fallbackSummary(address, scores, walletData),
      provider: "fallback",
      cached: false
    };
    set(cacheKey, summary, 24 * 60 * 60 * 1000);
    return summary;
  }
}

module.exports = {
  generateSummary
};
