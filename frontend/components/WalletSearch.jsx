import { useState } from "react";
import { useRouter } from "next/router";
import { isAddress, JsonRpcProvider } from "ethers";
import { ArrowRight, Search } from "lucide-react";

const ALCHEMY_KEY = process.env.NEXT_PUBLIC_ALCHEMY_KEY;
const ENS_RPC_URL = ALCHEMY_KEY ? `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}` : "";

async function resolveWallet(value) {
  if (isAddress(value)) return value;
  if (!value.toLowerCase().endsWith(".eth") || !ENS_RPC_URL) return null;
  const provider = new JsonRpcProvider(ENS_RPC_URL);
  return provider.resolveName(value);
}

export default function WalletSearch({ compact = false }) {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [resolving, setResolving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const value = address.trim();
    setResolving(true);
    const resolved = await resolveWallet(value).catch(() => null);
    setResolving(false);

    if (!resolved || !isAddress(resolved)) {
      setError(ENS_RPC_URL ? "Enter a valid address or ENS name" : "Enter a valid Ethereum address");
      return;
    }
    setError("");
    router.push(`/${resolved}`);
  }

  return (
    <form onSubmit={submit} className={compact ? "w-full" : "w-full max-w-3xl"}>
      <div className="glass-panel flex min-h-16 flex-col gap-3 rounded-md p-2 sm:flex-row sm:items-center">
        <label className="flex min-h-12 flex-1 items-center gap-3 rounded-md bg-black/18 px-4">
          <Search className="h-5 w-5 shrink-0 text-[#888780]" aria-hidden="true" />
          <input
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="0x... wallet address or vitalik.eth"
            className="w-full bg-transparent text-base text-ink outline-none placeholder:text-[#66645f]"
            aria-label="Ethereum wallet address or ENS name"
          />
        </label>
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#f6f4eb] px-5 font-semibold text-void transition hover:bg-white"
        >
          <span>{resolving ? "Resolving" : "Reveal DNA"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {error ? <p className="mt-2 text-sm text-[#D85A30]">{error}</p> : null}
    </form>
  );
}
