import Head from "next/head";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { isAddress, JsonRpcProvider } from "ethers";
import makeBlockie from "ethereum-blockies-base64";
import {
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  Share2,
  ShieldCheck
} from "lucide-react";
import ActivityHeatmap from "../components/ActivityHeatmap";
import ActivityTimeline from "../components/ActivityTimeline";
import DNAVisual from "../components/DNAVisual";
import MintButton from "../components/MintButton";
import ScoreHistoryChart from "../components/ScoreHistoryChart";
import ScoreRadar from "../components/ScoreRadar";
import WalletSearch from "../components/WalletSearch";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const ALCHEMY_KEY = process.env.NEXT_PUBLIC_ALCHEMY_KEY;
const ENS_RPC_URL = ALCHEMY_KEY ? `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}` : "";
const CHAINS = [
  { id: "ethereum", label: "Ethereum", detail: "Sepolia", tint: "#378ADD", explorer: "https://sepolia.etherscan.io/address/" },
  { id: "polygon", label: "Polygon", detail: "Amoy", tint: "#7F77DD", explorer: "https://amoy.polygonscan.com/address/" },
  { id: "base", label: "Base", detail: "Sepolia", tint: "#1D9E75", explorer: "https://sepolia.basescan.org/address/" },
  { id: "all", label: "All Chains", detail: "Aggregate", tint: "#EF9F27", explorer: "https://sepolia.etherscan.io/address/" }
];
const DIMENSIONS = [
  ["DeFi", "defiScore", "#378ADD", "Protocols used, contract activity, token movement"],
  ["Builder", "builderScore", "#D85A30", "Contracts deployed and technical activity"],
  ["DAO", "daoScore", "#7F77DD", "Governance-like interaction patterns"],
  ["Holder", "holderScore", "#1D9E75", "ETH, token, and NFT ownership diversity"],
  ["Longevity", "longevityScore", "#EF9F27", "Wallet age and consistency of activity"]
];

function shortAddress(address = "") {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function tierColor(score) {
  if (score >= 95) return "#D85A30";
  if (score >= 80) return "#EF9F27";
  if (score >= 60) return "#7F77DD";
  if (score >= 40) return "#1D9E75";
  if (score >= 20) return "#378ADD";
  return "#888780";
}

function tierFor(score) {
  if (score >= 95) return ["legend", "Legend"];
  if (score >= 80) return ["protocol", "Protocol"];
  if (score >= 60) return ["veteran", "Veteran"];
  if (score >= 40) return ["contributor", "Contributor"];
  if (score >= 20) return ["explorer", "Explorer"];
  return ["genesis", "Genesis"];
}

function aggregateFromMultiscore(multiscore, fallback) {
  if (!multiscore) return fallback;
  const chains = Object.values(multiscore.chains || {});
  const source = chains.length ? chains : [fallback];
  const [tier, tierLabel] = tierFor(multiscore.crossChainScore);
  const scores = DIMENSIONS.reduce((acc, [, key]) => {
    acc[key] = Math.round(source.reduce((sum, chain) => sum + (chain.scores?.[key] || 0), 0) / source.length);
    return acc;
  }, {});
  scores.overallScore = multiscore.crossChainScore;
  scores.tier = tier;
  scores.tierLabel = tierLabel;

  return {
    ...fallback,
    scores,
    walletData: {
      chain: "all",
      totalTxCount: source.reduce((sum, chain) => sum + (chain.walletData?.totalTxCount || 0), 0),
      txCount: source.reduce((sum, chain) => sum + (chain.walletData?.totalTxCount || 0), 0),
      contractsDeployed: source.reduce((sum, chain) => sum + (chain.walletData?.contractsDeployed || 0), 0),
      ethBalance: source.reduce((sum, chain) => sum + (chain.walletData?.ethBalance || 0), 0),
      nftCount: source.reduce((sum, chain) => sum + (chain.walletData?.nftCount || 0), 0),
      walletAgeInDays: Math.max(...source.map((chain) => chain.walletData?.walletAgeInDays || 0)),
      uniqueContractsCalled: source.reduce((sum, chain) => sum + (chain.walletData?.uniqueContractsCalled || 0), 0),
      uniqueTokensHeld: source.reduce((sum, chain) => sum + (chain.walletData?.uniqueTokensHeld || 0), 0),
      txDates: source.flatMap((chain) => chain.walletData?.txDates || [])
    }
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const { address } = router.query;
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [ensName, setEnsName] = useState("");
  const [multiScore, setMultiScore] = useState(null);
  const [selectedChain, setSelectedChain] = useState("ethereum");
  const [scoreHistory, setScoreHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [scoreGlow, setScoreGlow] = useState(false);
  const [copied, setCopied] = useState("");
  const [watchEmail, setWatchEmail] = useState("");
  const [watchStatus, setWatchStatus] = useState("");
  const [origin, setOrigin] = useState("");

  const profileAddress = typeof address === "string"
    ? address
    : typeof router.asPath === "string"
      ? router.asPath.split("?")[0].replace(/^\/+/, "")
      : "";
  const validAddress = isAddress(profileAddress);
  const avatar = useMemo(() => (validAddress ? makeBlockie(profileAddress) : ""), [profileAddress, validAddress]);
  const activeChain = CHAINS.find((chain) => chain.id === selectedChain) || CHAINS[0];

  const displayProfile = useMemo(() => {
    if (!profile) return null;
    if (selectedChain === "ethereum") return profile;
    if (selectedChain === "all") return aggregateFromMultiscore(multiScore, profile);
    return multiScore?.chains?.[selectedChain] || profile;
  }, [multiScore, profile, selectedChain]);

  const loadProfile = useCallback(async (manual = false) => {
    if (!profileAddress || !validAddress) return;
    if (manual) setRefreshing(true);
    const response = await fetch(`${API_URL}/api/score/${profileAddress}?t=${Date.now()}`, { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Unable to load profile");
    setProfile((previous) => {
      if (previous && previous.scores?.overallScore !== payload.scores?.overallScore) {
        setScoreGlow(true);
        setTimeout(() => setScoreGlow(false), 1600);
      }
      return payload;
    });
    setError("");
    setLastUpdated(new Date());

    const key = `chaincred:history:${payload.address.toLowerCase()}`;
    const history = JSON.parse(localStorage.getItem(key) || "[]");
    const nextHistory = [...history, { at: new Date().toISOString(), score: payload.scores.overallScore }].slice(-30);
    localStorage.setItem(key, JSON.stringify(nextHistory));
    setScoreHistory(nextHistory);
  }, [profileAddress, validAddress]);

  const loadMultiscore = useCallback(async () => {
    if (!profileAddress || !validAddress || multiScore) return;
    const response = await fetch(`${API_URL}/api/multiscore/${profileAddress}?t=${Date.now()}`, { cache: "no-store" });
    if (response.ok) setMultiScore(await response.json());
  }, [multiScore, profileAddress, validAddress]);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!profileAddress) return;
    if (!validAddress) {
      setError("Invalid Ethereum address");
      setLoading(false);
      return;
    }

    setLoading(true);
    loadProfile()
      .catch((fetchError) => setError(fetchError.message))
      .finally(() => setLoading(false));
  }, [loadProfile, profileAddress, validAddress]);

  useEffect(() => {
    if (!profile?.address) return;
    fetch(`${API_URL}/api/summary/${profile.address}`)
      .then((response) => response.json())
      .then((payload) => setSummary(payload))
      .catch(() => setSummary(null));
  }, [profile?.address]);

  useEffect(() => {
    if (!profile?.address || !ENS_RPC_URL) return;
    const provider = new JsonRpcProvider(ENS_RPC_URL);
    provider.lookupAddress(profile.address)
      .then((name) => setEnsName(name || ""))
      .catch(() => setEnsName(""));
  }, [profile?.address]);

  useEffect(() => {
    if (!profileAddress || !validAddress) return undefined;
    const interval = setInterval(() => {
      loadProfile().catch(() => {});
      if (selectedChain !== "ethereum") loadMultiscore().catch(() => {});
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadMultiscore, loadProfile, profileAddress, selectedChain, validAddress]);

  async function copy(value, label) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(""), 1300);
  }

  async function refreshNow() {
    try {
      await Promise.all([loadProfile(true), selectedChain === "ethereum" ? Promise.resolve() : loadMultiscore()]);
    } catch (refreshError) {
      setError(refreshError.message);
    } finally {
      setRefreshing(false);
    }
  }

  async function chooseChain(chainId) {
    setSelectedChain(chainId);
    if (chainId !== "ethereum") await loadMultiscore().catch(() => {});
  }

  async function watchWallet(event) {
    event.preventDefault();
    setWatchStatus("Saving watch...");
    const response = await fetch(`${API_URL}/api/watch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address: profile.address, email: watchEmail })
    });
    const payload = await response.json();
    setWatchStatus(response.ok ? `Watching ${shortAddress(payload.address)} for tier changes.` : payload.error || "Unable to watch wallet");
  }

  if (loading) {
    return (
      <main className="app-bg noise flex min-h-screen items-center justify-center px-5">
        <div className="glass-panel rounded-md p-8 text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-pulse rounded-full border border-[#EF9F27]/50" />
          <p className="mono text-sm text-muted">Loading ChainCred...</p>
        </div>
      </main>
    );
  }

  if (error && !profile) {
    return (
      <main className="app-bg noise mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-5">
        <p className="eyebrow">Lookup failed</p>
        <p className="mt-3 text-3xl font-bold text-ink">{error}</p>
        <div className="mt-6">
          <WalletSearch compact />
        </div>
      </main>
    );
  }

  const { scores, walletData } = displayProfile;
  const color = selectedChain === "all" ? activeChain.tint : tierColor(scores.overallScore);
  const zeroHistory = walletData.totalTxCount === 0;
  const appUrl = origin || "https://chaincred-omega.vercel.app";
  const profileUrl = `${appUrl}/${profile.address}`;
  const badgeUrl = `${appUrl}/api/badge/${profile.address}`;
  const widgetUrl = `${appUrl}/widget/${profile.address}`;
  const markdown = `[![ChainCred](${badgeUrl})](${profileUrl})`;
  const iframe = `<iframe src="${widgetUrl}" width="360" height="560" style="border:0;border-radius:8px;overflow:hidden"></iframe>`;
  const ogUrl = `${appUrl}/api/og/${profile.address}?score=${scores.overallScore}&tier=${encodeURIComponent(scores.tierLabel)}`;

  return (
    <>
      <Head>
        <title>{shortAddress(profile.address)} | ChainCred</title>
        <meta name="description" content={`ChainCred score ${scores.overallScore}/100 for ${profile.address}`} />
        <meta property="og:title" content={`ChainCred ${scores.overallScore}/100 - ${shortAddress(profile.address)}`} />
        <meta property="og:description" content={summary?.summary || "On-chain reputation DNA for Ethereum wallets."} />
        <meta property="og:image" content={ogUrl} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <main className="app-bg noise min-h-screen px-5 py-6 sm:px-8">
        <nav className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a href="/" className="mono text-sm font-bold tracking-[0.32em] text-ink">CHAINCRED</a>
          <div className="w-full max-w-xl">
            <WalletSearch compact />
          </div>
        </nav>

        <section className="mx-auto grid max-w-7xl gap-8 py-10 lg:grid-cols-[0.86fr_1.14fr]">
          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <div className="relative">
              <DNAVisual address={profile.address} className="mx-auto aspect-[2/3] max-h-[720px]" />
              <div className="absolute left-4 top-4 rounded-sm border border-line bg-black/45 px-3 py-2 backdrop-blur-md">
                <p className="mono text-xs uppercase tracking-[0.16em] text-muted">DNA print</p>
              </div>
            </div>
            <div className={`glass-panel rounded-md p-5 ${scoreGlow ? "score-glow" : ""}`}>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">{selectedChain === "all" ? "Cross-chain score" : "Overall score"}</p>
                  <p className="mono mt-2 text-6xl font-bold leading-none" style={{ color }}>{scores.overallScore}</p>
                </div>
                <div className="rounded-md border border-line bg-white/5 px-3 py-2 text-right">
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">Tier</p>
                  <p className="mt-1 font-bold text-ink">{scores.tierLabel}</p>
                </div>
              </div>
            </div>
            <MintButton address={profile.address} hasMinted={profile.hasMinted} tokenId={profile.tokenId} />
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => copy(profileUrl, "profile")} className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white/5 px-4 py-3 text-sm text-muted transition hover:border-[#378ADD]/50 hover:text-ink">
                {copied === "profile" ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span>Share</span>
              </button>
              <button onClick={refreshNow} className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white/5 px-4 py-3 text-sm text-muted transition hover:border-[#EF9F27]/50 hover:text-ink">
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          </aside>

          <div className="space-y-5">
            <header className="glass-panel rounded-md p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <img src={avatar} alt="" className="h-16 w-16 rounded-md border border-line" />
                  <div>
                    <p className="eyebrow">Wallet identity</p>
                    <h1 className="mono mt-1 text-2xl font-bold text-ink">{ensName || shortAddress(profile.address)}</h1>
                    <p className="mono mt-1 break-all text-xs text-muted">{profile.address}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted">
                      <button onClick={() => copy(profile.address, "address")} className="inline-flex items-center gap-1.5 hover:text-ink">
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copied === "address" ? "Copied" : "Copy address"}</span>
                      </button>
                      <a href={`${activeChain.explorer}${profile.address}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink">
                        <span>Explorer</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold text-white" style={{ background: color }}>
                  <BadgeCheck className="h-4 w-4" />
                  <span>{scores.tierLabel.toUpperCase()}</span>
                </span>
              </div>
            </header>

            <div className="glass-panel rounded-md p-3">
              <div className="grid gap-2 sm:grid-cols-4">
                {CHAINS.map((chain) => {
                  const configured = chain.id === "all" || chain.id === "ethereum" || multiScore?.configuredChains?.[chain.id];
                  return (
                    <button
                      key={chain.id}
                      onClick={() => chooseChain(chain.id)}
                      className={`rounded-md border px-3 py-3 text-left transition ${selectedChain === chain.id ? "border-white/35 bg-white/10" : "border-line bg-black/10 hover:border-white/25"}`}
                    >
                      <span className="block text-sm font-semibold text-ink">{chain.label}</span>
                      <span className="mt-1 block text-xs text-muted">{configured ? chain.detail : "Needs API keys"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {summary?.summary ? (
              <div className="glass-panel rounded-md border-[#EF9F27]/35 p-5">
                <p className="eyebrow">AI reputation summary</p>
                <p className="mt-3 text-lg leading-8 text-ink">{summary.summary}</p>
                <p className="mt-2 text-xs text-muted">{summary.provider === "groq" ? "Generated with Groq" : "Deterministic fallback until Groq is configured"}</p>
              </div>
            ) : null}

            {zeroHistory ? (
              <div className="glass-panel rounded-md border-[#EF9F27]/40 p-5 text-muted">
                This chain has no indexed on-chain history yet. Try another chain tab or check back after activity confirms.
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-5">
              {DIMENSIONS.map(([label, key, dimensionColor]) => (
                <div key={key} className="glass-panel rounded-md p-4">
                  <p className="text-xs uppercase tracking-[0.15em] text-muted">{label}</p>
                  <p className="mono mt-3 text-3xl font-bold text-ink">{scores[key]}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: `${scores[key]}%`, background: dimensionColor }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {DIMENSIONS.map(([label, key, dimensionColor, description], index) => (
                <div key={key} className="glass-panel rounded-md p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="mono rounded-sm border border-line px-2 py-1 text-xs text-muted">0{index + 1}</span>
                      <p className="font-semibold text-ink">{label}</p>
                    </div>
                    <p className="mono text-sm text-muted">{scores[key]}/100</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="progress-fill h-full rounded-full" style={{ width: `${scores[key]}%`, background: dimensionColor }} />
                  </div>
                  <p className="mt-2 text-sm text-muted">{description}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
              <ScoreRadar scores={scores} />
              <div className="glass-panel rounded-md p-5">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Credential status</p>
                    <p className="text-xs text-muted">{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Auto-refreshes every 10 minutes"}</p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-[#1D9E75]" />
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <span className="text-muted">Soulbound token</span>
                    <span className="font-semibold text-ink">{profile.hasMinted ? `Token #${profile.tokenId}` : "Not minted"}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <span className="text-muted">Network view</span>
                    <span className="font-semibold text-ink">{activeChain.label}</span>
                  </div>
                  <a href={`${activeChain.explorer}${profile.address}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[#EF9F27]">
                    <span>Inspect wallet on explorer</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
              <ActivityHeatmap txDates={walletData.txDates || []} />
              <ScoreHistoryChart history={scoreHistory} />
            </div>

            <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
              <div className="glass-panel rounded-md p-5">
                <div className="mb-4 flex items-center gap-3">
                  <Bell className="h-5 w-5 text-[#EF9F27]" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Milestone alerts</p>
                    <p className="text-xs text-muted">Get notified when this wallet changes tier</p>
                  </div>
                </div>
                <form onSubmit={watchWallet} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={watchEmail}
                    onChange={(event) => setWatchEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="min-h-11 flex-1 rounded-md border border-line bg-black/20 px-3 text-sm text-ink outline-none placeholder:text-[#66645f]"
                  />
                  <button className="rounded-md bg-[#f6f4eb] px-4 py-2 text-sm font-semibold text-void">Watch</button>
                </form>
                {watchStatus ? <p className="mt-3 text-sm text-muted">{watchStatus}</p> : null}
              </div>

              <div className="glass-panel rounded-md p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Embeddable badge</p>
                    <p className="text-xs text-muted">Markdown badge and iframe widget</p>
                  </div>
                  <img src={badgeUrl} alt="ChainCred badge" className="h-7" />
                </div>
                <div className="space-y-3">
                  <div className="rounded-md border border-line bg-black/20 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.16em] text-muted">Markdown</span>
                      <button onClick={() => copy(markdown, "markdown")} className="text-xs text-[#EF9F27]">{copied === "markdown" ? "Copied" : "Copy"}</button>
                    </div>
                    <code className="block break-all text-xs text-muted">{markdown}</code>
                  </div>
                  <div className="rounded-md border border-line bg-black/20 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.16em] text-muted">Iframe</span>
                      <button onClick={() => copy(iframe, "iframe")} className="text-xs text-[#EF9F27]">{copied === "iframe" ? "Copied" : "Copy"}</button>
                    </div>
                    <code className="block break-all text-xs text-muted">{iframe}</code>
                  </div>
                </div>
              </div>
            </div>

            <ActivityTimeline walletData={walletData} />
          </div>
        </section>
      </main>
    </>
  );
}
