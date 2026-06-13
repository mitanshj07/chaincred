import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { isAddress } from "ethers";
import { ArrowUpRight, BadgeCheck, DatabaseZap, GitBranch, ShieldCheck } from "lucide-react";
import DNAVisual from "../components/DNAVisual";
import WalletSearch from "../components/WalletSearch";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const featuredAddress = "0xF2838E9976FEd502dfe2B247aa398F1628d8fB41";
const examples = [
  featuredAddress,
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "0x00000000219ab540356cBB839Cbe05303d7705Fa"
];
const previewFallbacks = {
  [featuredAddress]: { overallScore: 17, tierLabel: "Genesis" }
};

function shortAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function Home() {
  const router = useRouter();
  const [previews, setPreviews] = useState({});
  const [compareA, setCompareA] = useState(featuredAddress);
  const [compareB, setCompareB] = useState(examples[1]);
  const [compareError, setCompareError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all(
      examples.map((address) =>
        fetch(`${API_URL}/api/score/${address}?t=${Date.now()}`, { cache: "no-store" })
          .then((response) => response.json())
          .then((payload) => [address, payload])
          .catch(() => [address, null])
      )
    ).then((entries) => {
      if (!alive) return;
      setPreviews(Object.fromEntries(entries));
    });
    return () => {
      alive = false;
    };
  }, []);

  function submitCompare(event) {
    event.preventDefault();
    const a = compareA.trim();
    const b = compareB.trim();
    if (!isAddress(a) || !isAddress(b)) {
      setCompareError("Enter two wallet addresses to compare");
      return;
    }
    setCompareError("");
    router.push(`/compare/${a}/${b}`);
  }

  return (
    <>
      <Head>
        <title>ChainCred | On-chain reputation DNA</title>
        <meta name="description" content="Generate, compare, mint, and embed wallet reputation DNA for Ethereum addresses." />
        <meta property="og:title" content="ChainCred" />
        <meta property="og:description" content="On-chain reputation DNA for Ethereum wallets." />
        <meta property="og:image" content={`https://chaincred-omega.vercel.app/api/og/${featuredAddress}?score=17&tier=Genesis`} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <main className="app-bg noise min-h-screen overflow-hidden px-5 py-6 sm:px-8">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <a href="/" className="mono text-sm font-bold tracking-[0.32em] text-ink">CHAINCRED</a>
        <a href="/leaderboard" className="inline-flex items-center gap-2 rounded-md border border-line bg-white/5 px-4 py-2 text-sm text-muted transition hover:border-[#EF9F27]/50 hover:text-ink">
          <span>Leaderboard</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </nav>

      <section className="relative mx-auto flex min-h-[calc(100vh-96px)] max-w-7xl items-center pb-20 pt-14">
        <div className="pointer-events-none absolute right-[-90px] top-12 hidden w-[470px] rotate-3 opacity-72 blur-[0.2px] lg:block xl:right-4">
          <img
            src={`${API_URL}/api/dna/${featuredAddress}`}
            alt=""
            className="aspect-[2/3] w-full rounded-md object-cover shadow-[0_0_120px_rgba(55,138,221,0.24)]"
          />
        </div>
        <div className="relative z-10 w-full max-w-4xl">
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <span className="eyebrow rounded-sm border border-[#EF9F27]/30 bg-[#EF9F27]/10 px-3 py-2">Soulbound reputation DNA</span>
            <span className="mono rounded-sm border border-line bg-white/5 px-3 py-2 text-xs text-muted">Sepolia live</span>
          </div>
          <h1 className="max-w-4xl text-5xl font-extrabold leading-tight text-ink sm:text-7xl">
            Your on-chain reputation, visualised
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
            Enter any Ethereum wallet to reveal its DeFi, builder, DAO, holder, and longevity fingerprint as a generative DNA credential.
          </p>
          <div className="mt-9">
            <WalletSearch />
          </div>

          <form onSubmit={submitCompare} className="mt-4 max-w-3xl glass-panel rounded-md p-3">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input
                value={compareA}
                onChange={(event) => setCompareA(event.target.value)}
                className="min-h-12 rounded-md border border-line bg-black/18 px-3 text-sm text-ink outline-none placeholder:text-[#66645f]"
                placeholder="Wallet A"
              />
              <input
                value={compareB}
                onChange={(event) => setCompareB(event.target.value)}
                className="min-h-12 rounded-md border border-line bg-black/18 px-3 text-sm text-ink outline-none placeholder:text-[#66645f]"
                placeholder="Wallet B"
              />
              <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#EF9F27]/40 bg-[#EF9F27]/10 px-4 text-sm font-semibold text-[#EF9F27] transition hover:bg-[#EF9F27]/18">
                <span>Compare</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {compareError ? <p className="mt-2 text-sm text-[#D85A30]">{compareError}</p> : null}
          </form>

          <div className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              ["Verified contract", "Sepolia", ShieldCheck],
              ["Soulbound mint", "Token #1", BadgeCheck],
              ["Live scoring", "5 axes", DatabaseZap]
            ].map(([label, value, Icon]) => (
              <div key={label} className="glass-panel rounded-md p-4">
                <div className="mb-4 flex items-center justify-between">
                  <Icon className="h-5 w-5 text-[#EF9F27]" aria-hidden="true" />
                  <GitBranch className="h-4 w-4 text-muted" aria-hidden="true" />
                </div>
                <p className="mono text-xl font-bold text-ink">{value}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl pb-16">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Live fingerprints</p>
            <h2 className="mt-2 text-3xl font-bold text-ink">Wallet profiles worth inspecting</h2>
          </div>
          <a href="/leaderboard" className="inline-flex items-center gap-2 text-sm font-semibold text-[#EF9F27]">
            <span>Open leaderboard</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {examples.map((address, index) => {
            const preview = previews[address];
            const fallback = previewFallbacks[address];
            const score = preview?.scores?.overallScore || fallback?.overallScore;
            const tier = preview?.scores?.tierLabel || fallback?.tierLabel;
            return (
              <a key={address} href={`/${address}`} className="glass-panel group rounded-md p-3 transition hover:-translate-y-0.5 hover:border-[#EF9F27]/40">
                <DNAVisual address={address} className="aspect-[2/3]" />
                <div className="mt-4 flex items-end justify-between gap-3 px-1 pb-1">
                  <div>
                    <p className="mono text-sm text-ink">{shortAddress(address)}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted">{index === 0 ? "Minted profile" : "Example wallet"}</p>
                  </div>
                  <div className="text-right">
                    <p className="mono text-2xl font-bold text-ink">{score ?? "--"}</p>
                    <p className="text-xs text-muted">{tier ?? "Loading"}</p>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>
      </main>
    </>
  );
}
