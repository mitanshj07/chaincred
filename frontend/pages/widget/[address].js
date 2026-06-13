import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import DNAVisual from "../../components/DNAVisual";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

function shortAddress(address = "") {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function ChainCredWidget() {
  const router = useRouter();
  const address = typeof router.query.address === "string" ? router.query.address : "";
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!address) return;
    fetch(`${API_URL}/api/score/${address}`)
      .then((response) => response.json())
      .then(setProfile)
      .catch(() => setProfile(null));
  }, [address]);

  return (
    <main className="app-bg flex min-h-screen items-center justify-center p-3">
      <a href={`/${address}`} target="_blank" rel="noreferrer" className="glass-panel block w-full max-w-sm rounded-md p-3">
        <DNAVisual address={address} className="aspect-[2/3]" />
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="mono text-sm text-ink">{shortAddress(address)}</p>
            <p className="text-xs text-muted">ChainCred reputation</p>
          </div>
          <div className="text-right">
            <p className="mono text-3xl font-bold text-ink">{profile?.scores?.overallScore ?? "--"}</p>
            <p className="text-xs text-muted">{profile?.scores?.tierLabel ?? "Loading"}</p>
          </div>
        </div>
      </a>
    </main>
  );
}
