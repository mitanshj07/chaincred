const axios = require("axios");
const { formatEther, isAddress } = require("ethers");
const { get, set } = require("./cache");

const ETHERSCAN_V2_URL = process.env.ETHERSCAN_API_URL || "https://api.etherscan.io/v2/api";
const ETHERSCAN_MIN_INTERVAL_MS = Number(process.env.ETHERSCAN_MIN_INTERVAL_MS || 350);
let etherscanGate = Promise.resolve();
let lastEtherscanRequestAt = 0;

const KNOWN_SEPOLIA_PROTOCOLS = new Map([
  ["0x6ff5693b99212da76ad316178a184ab56d299b43", "Uniswap Universal Router"],
  ["0x3a9d48ab9751398bbfa63ad67599bb04e4bdf98b", "Uniswap Permit2"],
  ["0x1c7d4b196cb0c7b01d743fbc6116a902379c7238", "USDC Sepolia"],
  ["0xfff9976782d46cc05630d1f6ebab18b2324d6b14", "WETH Sepolia"]
]);

const chainConfig = {
  ethereum: {
    etherscanUrl: ETHERSCAN_V2_URL,
    chainId: process.env.ETHERSCAN_CHAIN_ID || "11155111",
    apiKey: process.env.ETHERSCAN_API_KEY,
    alchemyUrl: process.env.ALCHEMY_SEPOLIA_URL,
    nativeSymbol: "ETH"
  },
  polygon: {
    etherscanUrl: ETHERSCAN_V2_URL,
    chainId: process.env.POLYGON_CHAIN_ID || "80002",
    apiKey: process.env.ETHERSCAN_API_KEY,
    alchemyUrl: process.env.ALCHEMY_POLYGON_URL,
    nativeSymbol: "MATIC"
  },
  base: {
    etherscanUrl: ETHERSCAN_V2_URL,
    chainId: process.env.BASE_CHAIN_ID || "84532",
    apiKey: process.env.ETHERSCAN_API_KEY,
    alchemyUrl: process.env.ALCHEMY_BASE_URL,
    nativeSymbol: "ETH"
  }
};

function zeroWalletData(address, fetchError = false, chain = "ethereum") {
  return {
    address,
    chain,
    totalTxCount: 0,
    uniqueContractsCalled: 0,
    contractsDeployed: 0,
    uniqueTokensHeld: 0,
    nftCount: 0,
    ethBalance: 0,
    walletAgeInDays: 0,
    firstTxTimestamp: 0,
    lastTxTimestamp: 0,
    defiProtocolCount: 0,
    tokenTransferCount: 0,
    txDates: [],
    isContract: false,
    fetchError
  };
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForEtherscanSlot() {
  const previous = etherscanGate;
  let release;
  etherscanGate = new Promise((resolve) => {
    release = resolve;
  });

  await previous.catch(() => {});
  const waitMs = Math.max(0, ETHERSCAN_MIN_INTERVAL_MS - (Date.now() - lastEtherscanRequestAt));
  if (waitMs) await sleep(waitMs);
  lastEtherscanRequestAt = Date.now();
  release();
}

async function etherscanRequest(config, params, fallback = [], retry = true) {
  if (!config.apiKey) return fallback;

  const query = {
    ...params,
    apikey: config.apiKey
  };

  if (config.etherscanUrl.includes("api.etherscan.io/v2")) {
    query.chainid = config.chainId;
  }

  await waitForEtherscanSlot();
  const response = await axios.get(config.etherscanUrl, {
    params: query,
    timeout: 12000
  });

  const payload = response.data;
  if (payload.status === "1" && Array.isArray(payload.result)) {
    return payload.result;
  }
  if (payload.status === "1" && typeof payload.result === "string") {
    return payload.result;
  }

  const message = String(payload.message || payload.result || "");
  if (retry && /rate|limit|notok|busy/i.test(message)) {
    await sleep(1000);
    return etherscanRequest(config, params, fallback, false);
  }

  if (/No transactions found|No records found/i.test(message)) {
    return fallback;
  }

  throw new Error(`${params.action} failed: ${message || "unknown error"}`);
}

async function etherscanBalance(config, address) {
  try {
    const balanceWei = await etherscanRequest(
      config,
      {
        module: "account",
        action: "balance",
        address,
        tag: "latest"
      },
      "0"
    );
    return Number(formatEther(balanceWei || "0"));
  } catch (error) {
    console.warn(`[Fetcher] ${config.nativeSymbol} balance fetch failed:`, error.message);
    return 0;
  }
}

async function alchemyRpc(config, method, params, fallback) {
  if (!config.alchemyUrl) return fallback;
  try {
    const response = await axios.post(
      config.alchemyUrl,
      { jsonrpc: "2.0", id: 1, method, params },
      { timeout: 12000 }
    );
    return response.data?.result ?? fallback;
  } catch (error) {
    console.warn(`[Fetcher] ${method} failed:`, error.message);
    return fallback;
  }
}

async function alchemyNftCount(config, address) {
  if (!config.alchemyUrl) return 0;
  const match = config.alchemyUrl.match(/alchemy\.com\/v2\/([^/?]+)/);
  if (!match) return 0;

  const apiKey = match[1];
  const nftUrl = config.alchemyUrl
    .replace(/\/v2\/.*/, `/nft/v3/${apiKey}/getNFTsForOwner`)
    .replace("eth-sepolia.g.alchemy.com", "eth-sepolia.g.alchemy.com")
    .replace("polygon-amoy.g.alchemy.com", "polygon-amoy.g.alchemy.com")
    .replace("base-sepolia.g.alchemy.com", "base-sepolia.g.alchemy.com");

  try {
    const response = await axios.get(nftUrl, {
      params: {
        owner: address,
        withMetadata: false,
        pageSize: 1
      },
      timeout: 12000
    });
    return Number(response.data?.totalCount || response.data?.ownedNfts?.length || 0);
  } catch (error) {
    console.warn("[Fetcher] NFT count failed:", error.message);
    return 0;
  }
}

async function getAssetCounts(config, address) {
  const [tokenResult, nftResult] = await Promise.all([
    alchemyRpc(config, "alchemy_getTokenBalances", [address, "erc20"], { tokenBalances: [] }),
    alchemyNftCount(config, address)
  ]);

  const tokenBalances = Array.isArray(tokenResult?.tokenBalances)
    ? tokenResult.tokenBalances.filter((token) => {
      const balance = String(token.tokenBalance || "0x0");
      return balance !== "0x0" && balance !== "0";
    }).length
    : 0;

  return {
    tokenBalances,
    nftCount: Number(nftResult || 0)
  };
}

function summarize(address, txs, tokenTransfers, balanceEth, nftCount, tokenBalances, chain) {
  if (!txs.length) {
    return {
      ...zeroWalletData(address, false, chain),
      ethBalance: balanceEth,
      nftCount,
      uniqueTokensHeld: tokenBalances
    };
  }

  const uniqueContracts = new Set();
  const protocolInteractions = new Set();
  let contractsDeployed = 0;
  const contractCallCounts = new Map();

  for (const tx of txs) {
    const to = String(tx.to || "").toLowerCase();
    if (!to) {
      contractsDeployed++;
      continue;
    }

    if (to !== address.toLowerCase() && String(tx.input || "0x") !== "0x") {
      uniqueContracts.add(to);
      contractCallCounts.set(to, (contractCallCounts.get(to) || 0) + 1);
      if (chain === "ethereum" && KNOWN_SEPOLIA_PROTOCOLS.has(to)) {
        protocolInteractions.add(to);
      }
    }
  }

  for (const [contract, count] of contractCallCounts.entries()) {
    if (count > 1) protocolInteractions.add(contract);
  }

  const uniqueTokenContracts = new Set(
    tokenTransfers
      .map((transfer) => String(transfer.contractAddress || "").toLowerCase())
      .filter(Boolean)
  );

  const firstTxTimestamp = Number(txs[0]?.timeStamp || 0);
  const lastTxTimestamp = Number(txs[txs.length - 1]?.timeStamp || 0);
  const walletAgeInDays = firstTxTimestamp
    ? Math.max(0, Math.floor((Date.now() / 1000 - firstTxTimestamp) / 86400))
    : 0;

  return {
    address,
    chain,
    totalTxCount: txs.length,
    uniqueContractsCalled: uniqueContracts.size,
    contractsDeployed,
    uniqueTokensHeld: Math.max(tokenBalances, uniqueTokenContracts.size),
    nftCount,
    ethBalance: balanceEth,
    walletAgeInDays,
    firstTxTimestamp,
    lastTxTimestamp,
    defiProtocolCount: protocolInteractions.size,
    tokenTransferCount: tokenTransfers.length,
    txDates: txs.map((tx) => Number(tx.timeStamp || 0)).filter(Boolean),
    isContract: false
  };
}

async function loadWalletDataForChain(address, chain = "ethereum") {
  const started = Date.now();
  const config = chainConfig[chain] || chainConfig.ethereum;
  const normalizedAddress = address.toLowerCase();
  let primaryFetchError = false;

  try {
    const [txs, tokenTransfers, balanceEth, assets] = await Promise.all([
      etherscanRequest(config, {
        module: "account",
        action: "txlist",
        address,
        startblock: 0,
        endblock: 99999999,
        sort: "asc"
      }).catch((error) => {
        primaryFetchError = true;
        console.warn(`[Fetcher] ${chain} transaction fetch failed:`, error.message);
        return [];
      }),
      etherscanRequest(config, {
        module: "account",
        action: "tokentx",
        address,
        startblock: 0,
        endblock: 99999999,
        sort: "asc"
      }).catch((error) => {
        console.warn(`[Fetcher] ${chain} token transfer fetch failed:`, error.message);
        return [];
      }),
      etherscanBalance(config, address),
      getAssetCounts(config, address)
    ]);

    const summary = {
      ...summarize(normalizedAddress, txs, tokenTransfers, balanceEth, assets.nftCount, assets.tokenBalances, chain),
      fetchError: primaryFetchError
    };
    console.log(`[Fetcher] ${chain}:${address.slice(0, 6)}... fetched in ${Date.now() - started}ms`);
    return summary;
  } catch (error) {
    console.warn(`[Fetcher] Falling back to zero ${chain} wallet data:`, error.message);
    return zeroWalletData(normalizedAddress, true, chain);
  }
}

async function fetchWalletDataForChain(address, chain = "ethereum") {
  if (!isAddress(address)) throw new Error("Invalid Ethereum address");
  const normalizedAddress = address.toLowerCase();
  const cacheKey = `wallet:${chain}:${normalizedAddress}`;
  const cached = get(cacheKey);
  if (cached) return cached;

  const walletData = await loadWalletDataForChain(normalizedAddress, chain);
  if (!walletData.fetchError) {
    set(cacheKey, walletData, 10 * 60 * 1000);
  }
  return walletData;
}

async function fetchWalletData(address) {
  return fetchWalletDataForChain(address, "ethereum");
}

async function fetchWalletDataMultichain(address) {
  if (!isAddress(address)) throw new Error("Invalid Ethereum address");
  const [ethereum, polygon, base] = await Promise.all([
    fetchWalletDataForChain(address, "ethereum").catch(() => zeroWalletData(address, true, "ethereum")),
    fetchWalletDataForChain(address, "polygon").catch(() => zeroWalletData(address, true, "polygon")),
    fetchWalletDataForChain(address, "base").catch(() => zeroWalletData(address, true, "base"))
  ]);

  return { ethereum, polygon, base };
}

module.exports = {
  fetchWalletData,
  fetchWalletDataForChain,
  fetchWalletDataMultichain,
  zeroWalletData
};
