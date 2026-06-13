require("dotenv").config();
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const { ethers, isAddress } = require("ethers");
const { Resend } = require("resend");
const { fetchWalletData, fetchWalletDataMultichain } = require("./fetcher");
const { computeScores, getTier } = require("./scorer");
const { generateDNA } = require("./svgGenerator");
const { get, leaderboard, set, storeScoredWallet } = require("./cache");
const { uploadChainCredAssets } = require("./ipfs");
const { generateSummary } = require("./summarizer");

const app = express();
const port = process.env.PORT || 3001;
const rateLimits = new Map();
const watchedWallets = new Map();
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const CHAINCRED_ABI = [
  "function hasChainCred(address wallet) view returns (bool)",
  "function walletToTokenId(address wallet) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function mint(address wallet, tuple(uint8 defiScore,uint8 builderScore,uint8 daoScore,uint8 holderScore,uint8 longevityScore,uint16 overallScore,uint256 mintedAt) data)",
  "event ChainCredMinted(address indexed wallet, uint256 tokenId, uint16 overallScore)"
];

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = rateLimits.get(ip) || { count: 0, resetAt: now + 60 * 1000 };

  if (entry.resetAt <= now) {
    entry.count = 0;
    entry.resetAt = now + 60 * 1000;
  }

  entry.count += 1;
  rateLimits.set(ip, entry);

  if (entry.count > 20) {
    return res.status(429).json({ error: "Rate limit exceeded" });
  }

  return next();
});

function publicApiUrl() {
  return process.env.PUBLIC_API_URL || `http://localhost:${port}`;
}

function publicAppUrl() {
  return process.env.PUBLIC_APP_URL || "http://localhost:3000";
}

function shortAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

async function getScorePayload(address) {
  const checksum = ethers.getAddress(address);
  const cacheKey = `score:${checksum.toLowerCase()}`;
  const cached = get(cacheKey);
  if (cached) return cached;

  const walletData = await fetchWalletData(checksum);
  const scores = computeScores(walletData);
  const svg = generateDNA(checksum, scores);
  const payload = {
    address: checksum,
    scores,
    walletData,
    svg
  };

  if (!walletData.fetchError) {
    set(cacheKey, payload, 10 * 60 * 1000);
    storeScoredWallet(checksum, payload);
  }

  return payload;
}

function compactPayload(payload, hasMinted = false, tokenId = null) {
  return {
    address: payload.address,
    scores: {
      defiScore: payload.scores.defiScore,
      builderScore: payload.scores.builderScore,
      daoScore: payload.scores.daoScore,
      holderScore: payload.scores.holderScore,
      longevityScore: payload.scores.longevityScore,
      overallScore: payload.scores.overallScore,
      tier: payload.scores.tier,
      tierLabel: payload.scores.tierLabel,
      breakdown: payload.scores.breakdown
    },
    walletData: {
      chain: payload.walletData.chain || "ethereum",
      totalTxCount: payload.walletData.totalTxCount,
      txCount: payload.walletData.totalTxCount,
      contractsDeployed: payload.walletData.contractsDeployed,
      ethBalance: payload.walletData.ethBalance,
      nftCount: payload.walletData.nftCount,
      walletAgeInDays: payload.walletData.walletAgeInDays,
      uniqueContractsCalled: payload.walletData.uniqueContractsCalled,
      uniqueTokensHeld: payload.walletData.uniqueTokensHeld,
      tokenTransferCount: payload.walletData.tokenTransferCount,
      defiProtocolCount: payload.walletData.defiProtocolCount,
      firstTxTimestamp: payload.walletData.firstTxTimestamp,
      lastTxTimestamp: payload.walletData.lastTxTimestamp,
      txDates: payload.walletData.txDates || [],
      fetchError: Boolean(payload.walletData.fetchError)
    },
    svgUrl: `/api/dna/${payload.address}`,
    metadataUrl: `/api/metadata/${payload.address}`,
    hasMinted,
    tokenId
  };
}

function compactChainPayload(address, chain, walletData) {
  const scores = computeScores(walletData);
  return {
    address,
    chain,
    scores,
    walletData: {
      chain,
      totalTxCount: walletData.totalTxCount,
      txCount: walletData.totalTxCount,
      contractsDeployed: walletData.contractsDeployed,
      ethBalance: walletData.ethBalance,
      nftCount: walletData.nftCount,
      walletAgeInDays: walletData.walletAgeInDays,
      uniqueContractsCalled: walletData.uniqueContractsCalled,
      uniqueTokensHeld: walletData.uniqueTokensHeld,
      tokenTransferCount: walletData.tokenTransferCount,
      defiProtocolCount: walletData.defiProtocolCount,
      firstTxTimestamp: walletData.firstTxTimestamp,
      lastTxTimestamp: walletData.lastTxTimestamp,
      txDates: walletData.txDates || [],
      fetchError: Boolean(walletData.fetchError)
    }
  };
}

function aggregateMultichain(address, chains) {
  const payloads = Object.entries(chains).reduce((acc, [chain, walletData]) => {
    acc[chain] = compactChainPayload(address, chain, walletData);
    return acc;
  }, {});
  const scoredChains = Object.values(payloads);
  const activeChains = scoredChains.filter((payload) => payload.walletData.totalTxCount > 0);
  const sourceChains = activeChains.length ? activeChains : scoredChains;
  const average = sourceChains.reduce((sum, payload) => sum + payload.scores.overallScore, 0) / sourceChains.length;
  const bonus = Math.min(Math.max(activeChains.length - 1, 0) * 10, 20);
  const crossChainScore = Math.round(Math.min(100, average + bonus));
  const tier = getTier(crossChainScore);

  return {
    address,
    crossChainScore,
    tier: tier.tier,
    tierLabel: tier.tierLabel,
    activeChains: activeChains.map((payload) => payload.chain),
    configuredChains: {
      ethereum: Boolean(process.env.ETHERSCAN_API_KEY && process.env.ALCHEMY_SEPOLIA_URL),
      polygon: Boolean(process.env.POLYGONSCAN_API_KEY && process.env.ALCHEMY_POLYGON_URL),
      base: Boolean(process.env.BASESCAN_API_KEY && process.env.ALCHEMY_BASE_URL)
    },
    chains: payloads
  };
}

function metadataFor(payload) {
  const { address, scores, walletData } = payload;
  return {
    name: `ChainCred - ${shortAddress(address)}`,
    description: `On-chain reputation DNA for ${address}. Overall score: ${scores.overallScore}/100 (${scores.tierLabel}).`,
    image: `${publicApiUrl()}/api/dna/${address}`,
    external_url: `${publicAppUrl()}/${address}`,
    attributes: [
      { trait_type: "DeFi Score", value: scores.defiScore },
      { trait_type: "Builder Score", value: scores.builderScore },
      { trait_type: "DAO Score", value: scores.daoScore },
      { trait_type: "Holder Score", value: scores.holderScore },
      { trait_type: "Longevity Score", value: scores.longevityScore },
      { trait_type: "Overall Score", value: scores.overallScore },
      { trait_type: "Tier", value: scores.tierLabel },
      { trait_type: "Wallet Age (days)", value: walletData.walletAgeInDays },
      { trait_type: "Contracts Deployed", value: walletData.contractsDeployed }
    ]
  };
}

function getContract(readOnly = true) {
  if (!process.env.CONTRACT_ADDRESS || !process.env.ALCHEMY_SEPOLIA_URL) {
    return null;
  }

  const provider = new ethers.JsonRpcProvider(process.env.ALCHEMY_SEPOLIA_URL);
  if (readOnly) {
    return new ethers.Contract(process.env.CONTRACT_ADDRESS, CHAINCRED_ABI, provider);
  }

  if (!process.env.UPDATER_PRIVATE_KEY) {
    return null;
  }

  const wallet = new ethers.Wallet(process.env.UPDATER_PRIVATE_KEY, provider);
  return new ethers.Contract(process.env.CONTRACT_ADDRESS, CHAINCRED_ABI, wallet);
}

async function chainCredState(address) {
  const contract = getContract(true);
  if (!contract) return { hasMinted: false, tokenId: null };

  try {
    const hasMinted = await contract.hasChainCred(address);
    const tokenId = hasMinted ? await contract.walletToTokenId(address) : null;
    return { hasMinted, tokenId: tokenId ? tokenId.toString() : null };
  } catch (error) {
    console.warn("[Contract] Read failed:", error.message);
    return { hasMinted: false, tokenId: null };
  }
}

function reputationStruct(scores) {
  return {
    defiScore: scores.defiScore,
    builderScore: scores.builderScore,
    daoScore: scores.daoScore,
    holderScore: scores.holderScore,
    longevityScore: scores.longevityScore,
    overallScore: scores.overallScore,
    mintedAt: 0
  };
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "chaincred-api",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/score/:address", async (req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    if (!isAddress(req.params.address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" });
    }

    const payload = await getScorePayload(req.params.address);
    const state = await chainCredState(payload.address);
    return res.json(compactPayload(payload, state.hasMinted, state.tokenId));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/summary/:address", async (req, res) => {
  try {
    res.setHeader("Cache-Control", "public, max-age=86400");
    if (!isAddress(req.params.address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" });
    }

    const payload = await getScorePayload(req.params.address);
    const summary = await generateSummary(payload.address, payload.scores, payload.walletData);
    return res.json(summary);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/multiscore/:address", async (req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    if (!isAddress(req.params.address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" });
    }

    const checksum = ethers.getAddress(req.params.address);
    const chains = await fetchWalletDataMultichain(checksum);
    return res.json(aggregateMultichain(checksum, chains));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/dna/:address", async (req, res) => {
  try {
    if (!isAddress(req.params.address)) {
      return res.status(400).send("Invalid Ethereum address");
    }

    const payload = await getScorePayload(req.params.address);
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=600");
    return res.send(payload.svg);
  } catch (error) {
    console.error(error);
    return res.status(500).send(error.message);
  }
});

app.get("/api/metadata/:addressOrToken", async (req, res) => {
  try {
    res.setHeader("Cache-Control", "public, max-age=300");
    let address = req.params.addressOrToken;

    if (!isAddress(address)) {
      if (!/^\d+$/.test(address)) {
        return res.status(400).json({ error: "Invalid Ethereum address or token ID" });
      }

      const contract = getContract(true);
      if (!contract) {
        return res.status(503).json({
          error: "Token metadata lookup requires CONTRACT_ADDRESS and ALCHEMY_SEPOLIA_URL. Use /api/metadata/:address locally before deployment."
        });
      }
      address = await contract.ownerOf(address);
    }

    const payload = await getScorePayload(address);
    return res.json(metadataFor(payload));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/leaderboard", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    wallets: leaderboard(10).map((payload, index) => ({
      rank: index + 1,
      address: payload.address,
      scores: payload.scores,
      walletData: payload.walletData,
      svgUrl: `/api/dna/${payload.address}`
    }))
  });
});

app.post("/api/mint", async (req, res) => {
  try {
    const { address } = req.body || {};
    if (!isAddress(address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" });
    }

    const checksum = ethers.getAddress(address);
    const contract = getContract(false);
    if (!contract) {
      return res.status(503).json({
        error: "Minting is not configured. Set CONTRACT_ADDRESS, ALCHEMY_SEPOLIA_URL, and UPDATER_PRIVATE_KEY."
      });
    }

    if (await contract.hasChainCred(checksum)) {
      return res.status(409).json({ error: "Already minted" });
    }

    const payload = await getScorePayload(checksum);
    const metadata = metadataFor(payload);
    const ipfs = await uploadChainCredAssets({
      metadata,
      svg: payload.svg,
      address: checksum
    });
    const tx = await contract.mint(checksum, reputationStruct(payload.scores));
    const receipt = await tx.wait();
    const event = receipt.logs
      .map((log) => {
        try {
          return contract.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .find((log) => log?.name === "ChainCredMinted");
    const tokenId = event?.args?.tokenId?.toString() || null;

    return res.json({
      txHash: receipt.hash,
      tokenId,
      ipfs,
      openseaUrl: tokenId && process.env.CONTRACT_ADDRESS
        ? `https://testnets.opensea.io/assets/sepolia/${process.env.CONTRACT_ADDRESS}/${tokenId}`
        : null
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.post("/api/watch", async (req, res) => {
  try {
    const { address, email } = req.body || {};
    if (!isAddress(address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""))) {
      return res.status(400).json({ error: "Enter a valid email address" });
    }

    const payload = await getScorePayload(address);
    const key = `${payload.address.toLowerCase()}:${String(email).toLowerCase()}`;
    watchedWallets.set(key, {
      address: payload.address,
      email: String(email).toLowerCase(),
      lastTier: payload.scores.tier,
      lastScore: payload.scores.overallScore,
      lastEmailAt: 0,
      subscribedAt: new Date().toISOString()
    });

    return res.json({
      ok: true,
      address: payload.address,
      email: String(email).toLowerCase(),
      tier: payload.scores.tierLabel,
      score: payload.scores.overallScore,
      persistence: "memory"
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/cron/rescore", async (req, res) => {
  const report = {
    checked: 0,
    changed: 0,
    sent: 0,
    skipped: 0,
    configuredEmail: Boolean(process.env.RESEND_API_KEY),
    persistence: "memory"
  };

  try {
    const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
    const from = process.env.EMAIL_FROM || "ChainCred <onboarding@resend.dev>";

    for (const [key, watcher] of watchedWallets.entries()) {
      if (report.sent >= 20) break;
      report.checked += 1;

      const payload = await getScorePayload(watcher.address);
      if (payload.scores.tier === watcher.lastTier) {
        watcher.lastScore = payload.scores.overallScore;
        continue;
      }

      report.changed += 1;
      const now = Date.now();
      if (!resend || now - watcher.lastEmailAt < WEEK_MS) {
        report.skipped += 1;
        watcher.lastTier = payload.scores.tier;
        watcher.lastScore = payload.scores.overallScore;
        watchedWallets.set(key, watcher);
        continue;
      }

      await resend.emails.send({
        from,
        to: watcher.email,
        subject: `ChainCred tier changed: ${payload.scores.tierLabel}`,
        text: `${watcher.address} is now ${payload.scores.tierLabel} with a ${payload.scores.overallScore}/100 ChainCred score.\n\n${publicAppUrl()}/${watcher.address}`
      });

      watcher.lastTier = payload.scores.tier;
      watcher.lastScore = payload.scores.overallScore;
      watcher.lastEmailAt = now;
      watchedWallets.set(key, watcher);
      report.sent += 1;
    }

    return res.json(report);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message, report });
  }
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`[API] ChainCred listening on ${port}`);
  });
}

module.exports = app;
