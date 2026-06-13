import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { isAddress } from "ethers";
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip
} from "chart.js";
import { Radar } from "react-chartjs-2";
import { ArrowLeft, ArrowRight, Copy, Share2 } from "lucide-react";
import DNAVisual from "../../components/DNAVisual";
import WalletSearch from "../../components/WalletSearch";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const DIMENSIONS = [
  ["DeFi", "defiScore"],
  ["Builder", "builderScore"],
  ["DAO", "daoScore"],
  ["Holder", "holderScore"],
  ["Longevity", "longevityScore"]
];

function shortAddress(address = "") {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function compareDelta(a, b) {
  const value = (a || 0) - (b || 0);
  return value > 0 ? `+${value}` : String(value);
}

export default function ComparePage() {
  const router = useRouter();
  const wallets = Array.isArray(router.query.wallets) ? router.query.wallets.slice(0, 4) : [];
  const [profiles, setProfiles] = useState([]);
  const [inputs, setInputs] = useState(["", ""]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!wallets.length) return;
    setInputs([wallets[0] || "", wallets[1] || ""]);
    const valid = wallets.filter(isAddress);
    if (valid.length !== wallets.length) {
      setError("Every comparison item must be an Ethereum address.");
      return;
    }
    setError("");
    Promise.all(
      valid.map((address) =>
        fetch(`${API_URL}/api/score/${address}?t=${Date.now()}`, { cache: "no-store" })
          .then((response) => response.json())
          .then((payload) => ({ address, payload }))
          .catch(() => ({ address, payload: null }))
      )
    ).then((results) => setProfiles(results.filter((result) => result.payload)));
  }, [router.query.wallets]);

  const chartData = useMemo(() => ({
    labels: DIMENSIONS.map(([label]) => label),
    datasets: profiles.map(({ payload }, index) => ({
      label: shortAddress(payload.address),
      data: DIMENSIONS.map(([, key]) => payload.scores[key]),
      borderColor: ["#EF9F27", "#378ADD", "#1D9E75", "#D85A30"][index % 4],
      backgroundColor: ["rgba(239,159,39,.12)", "rgba(55,138,221,.12)", "rgba(29,158,117,.12)", "rgba(216,90,48,.12)"][index % 4],
      pointBackgroundColor: "#f6f4eb",
      borderWidth: 2
    }))
  }), [profiles]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { display: false },
        angleLines: { color: "rgba(246,244,235,.10)" },
        grid: { color: "rgba(246,244,235,.10)" },
        pointLabels: { color: "#888780", font: { size: 11 } }
      }
    },
    plugins: {
      legend: { labels: { color: "#d4d0c3" } }
    }
  };

  function submit(event) {
    event.preventDefault();
    const next = inputs.map((input) => input.trim()).filter(Boolean);
    if (next.length < 2 || next.some((value) => !isAddress(value))) {
      setError("Enter at least two valid wallet addresses.");
      return;
    }
    router.push(`/compare/${next.join("/")}`);
  }

  async function copyShare() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1300);
  }

  const first = profiles[0]?.payload;
  const second = profiles[1]?.payload;

  return (
    <>
      <Head>
        <title>Compare Wallets | ChainCred</title>
        <meta name="description" content="Compare ChainCred wallet reputation scores across five dimensions." />
        <meta property="og:title" content="Compare ChainCred wallets" />
        <meta property="og:description" content="Overlaid on-chain reputation radar chart and score deltas." />
        <meta property="og:image" content="https://chaincred-omega.vercel.app/api/og/compare?score=VS&tier=Wallet%20comparison" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <main className="app-bg noise min-h-screen px-5 py-6 sm:px-8">
        <nav className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a href="/" className="inline-flex items-center gap-2 mono text-sm font-bold tracking-[0.24em] text-ink">
            <ArrowLeft className="h-4 w-4" />
            <span>CHAINCRED</span>
          </a>
          <div className="w-full max-w-xl">
            <WalletSearch compact />
          </div>
        </nav>

        <section className="mx-auto max-w-7xl py-10">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Wallet comparison</p>
              <h1 className="mt-2 text-4xl font-extrabold text-ink sm:text-6xl">Radar, deltas, receipts</h1>
            </div>
            <button onClick={copyShare} className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white/5 px-4 py-3 text-sm text-muted transition hover:border-[#EF9F27]/50 hover:text-ink">
              <Share2 className="h-4 w-4" />
              <span>{copied ? "Copied" : "Share comparison"}</span>
            </button>
          </div>

          <form onSubmit={submit} className="glass-panel mb-5 rounded-md p-3">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              {inputs.map((input, index) => (
                <input
                  key={index}
                  value={input}
                  onChange={(event) => setInputs((current) => current.map((value, inputIndex) => inputIndex === index ? event.target.value : value))}
                  placeholder={`Wallet ${index + 1}`}
                  className="min-h-12 rounded-md border border-line bg-black/18 px-3 text-sm text-ink outline-none placeholder:text-[#66645f]"
                />
              ))}
              <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#f6f4eb] px-4 text-sm font-semibold text-void">
                <span>Compare</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {error ? <p className="mt-2 text-sm text-[#D85A30]">{error}</p> : null}
          </form>

          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="glass-panel rounded-md p-5">
              <div className="mb-4">
                <p className="text-sm font-semibold text-ink">Overlaid score topology</p>
                <p className="text-xs text-muted">Five-axis comparison across selected wallets</p>
              </div>
              <div className="h-[420px]">
                {profiles.length ? <Radar data={chartData} options={chartOptions} /> : <div className="flex h-full items-center justify-center text-muted">Loading comparison...</div>}
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {profiles.slice(0, 2).map(({ payload }) => (
                  <a href={`/${payload.address}`} key={payload.address} className="glass-panel rounded-md p-3 transition hover:border-[#EF9F27]/40">
                    <DNAVisual address={payload.address} className="aspect-[2/3]" />
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <div>
                        <p className="mono text-sm text-ink">{shortAddress(payload.address)}</p>
                        <p className="text-xs text-muted">{payload.scores.tierLabel}</p>
                      </div>
                      <p className="mono text-4xl font-bold text-ink">{payload.scores.overallScore}</p>
                    </div>
                  </a>
                ))}
              </div>

              {first && second ? (
                <div className="glass-panel rounded-md p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-ink">Score diff</p>
                      <p className="text-xs text-muted">{shortAddress(first.address)} minus {shortAddress(second.address)}</p>
                    </div>
                    <Copy className="h-4 w-4 text-muted" />
                  </div>
                  <div className="space-y-3">
                    {[["Overall", "overallScore"], ...DIMENSIONS].map(([label, key]) => (
                      <div key={key} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-line pb-3 text-sm last:border-0 last:pb-0">
                        <span className="text-muted">{label}</span>
                        <span className="mono text-ink">{first.scores[key]} / {second.scores[key]}</span>
                        <span className="mono rounded-sm border border-line px-2 py-1 text-xs text-[#EF9F27]">{compareDelta(first.scores[key], second.scores[key])}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
