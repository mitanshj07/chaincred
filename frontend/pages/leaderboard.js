import { useEffect, useState } from "react";
import { ArrowUpRight, Medal, Search } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

function shortAddress(address = "") {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function Leaderboard() {
  const [wallets, setWallets] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/leaderboard?t=${Date.now()}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => setWallets(payload.wallets || []))
      .catch(() => setWallets([]));
  }, []);

  return (
    <main className="app-bg noise min-h-screen px-5 py-6 sm:px-8">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <a href="/" className="mono text-sm font-bold tracking-[0.32em] text-ink">CHAINCRED</a>
        <a href="/" className="inline-flex items-center gap-2 rounded-md border border-line bg-white/5 px-4 py-2 text-sm text-muted transition hover:border-[#EF9F27]/50 hover:text-ink">
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Search</span>
        </a>
      </nav>
      <section className="mx-auto max-w-6xl py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Reputation index</p>
            <h1 className="mt-2 text-4xl font-extrabold text-ink">Leaderboard</h1>
            <p className="mt-3 max-w-2xl text-muted">Ranked wallets scored during the current API runtime.</p>
          </div>
          <div className="glass-panel rounded-md px-4 py-3">
            <p className="mono text-2xl font-bold text-ink">{wallets.length}</p>
            <p className="text-xs uppercase tracking-[0.16em] text-muted">wallets indexed</p>
          </div>
        </div>
        <div className="glass-panel mt-8 overflow-x-auto rounded-md">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-white/6 text-xs uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="p-4">Rank</th>
                <th className="p-4">DNA</th>
                <th className="p-4">Address</th>
                <th className="p-4">Overall</th>
                <th className="p-4">Tier</th>
                <th className="p-4">Top dimension</th>
              </tr>
            </thead>
            <tbody>
              {wallets.map((wallet) => {
                const entries = [
                  ["DeFi", wallet.scores.defiScore],
                  ["Builder", wallet.scores.builderScore],
                  ["DAO", wallet.scores.daoScore],
                  ["Holder", wallet.scores.holderScore],
                  ["Longevity", wallet.scores.longevityScore]
                ];
                const top = entries.sort((a, b) => b[1] - a[1])[0];

                return (
                  <tr key={wallet.address} className="border-t border-line">
                    <td className="p-4">
                      <span className="mono inline-flex items-center gap-2 text-muted">
                        {wallet.rank <= 3 ? <Medal className="h-4 w-4 text-[#EF9F27]" aria-hidden="true" /> : null}
                        #{wallet.rank}
                      </span>
                    </td>
                    <td className="p-4">
                      <img src={`${API_URL}${wallet.svgUrl}`} alt="" className="h-20 w-14 rounded-sm border border-line object-cover" />
                    </td>
                    <td className="mono p-4">
                      <a href={`/${wallet.address}`} className="inline-flex items-center gap-2 text-ink hover:text-[#EF9F27]">
                        <span>{shortAddress(wallet.address)}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="mono p-4 text-xl font-bold text-ink">{wallet.scores.overallScore}</td>
                    <td className="p-4 text-muted">{wallet.scores.tierLabel}</td>
                    <td className="p-4 text-muted">{top[0]} · {top[1]}</td>
                  </tr>
                );
              })}
              {!wallets.length ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-muted">Score a wallet to populate the leaderboard.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
