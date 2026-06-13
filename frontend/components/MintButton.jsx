import { useState } from "react";
import { ethers } from "ethers";
import { CheckCircle2, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const SEPOLIA_CHAIN_ID = "0xaa36a7";

export default function MintButton({ address, hasMinted, tokenId }) {
  const [state, setState] = useState(hasMinted ? "success" : "idle");
  const [message, setMessage] = useState(hasMinted ? `ChainCred minted${tokenId ? ` · Token #${tokenId}` : ""}` : "");
  const [txHash, setTxHash] = useState("");

  async function mint() {
    try {
      if (!window.ethereum) {
        setState("error");
        setMessage("Please install MetaMask");
        return;
      }

      setState("connecting");
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const connected = ethers.getAddress(accounts[0]);
      if (connected !== ethers.getAddress(address)) {
        setState("error");
        setMessage("Connect the wallet you want to mint for");
        return;
      }

      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      if (chainId !== SEPOLIA_CHAIN_ID) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: SEPOLIA_CHAIN_ID }]
        });
      }

      setState("minting");
      const response = await fetch(`${API_URL}/api/mint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: connected })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Mint failed");
      }

      setTxHash(payload.txHash);
      setState("success");
      setMessage(`ChainCred minted${payload.tokenId ? ` · Token #${payload.tokenId}` : ""}`);
    } catch (error) {
      setState("error");
      setMessage(error.message);
    }
  }

  return (
    <div className="glass-panel rounded-md p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#1D9E75]/15 text-[#1D9E75]">
            {state === "success" ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          </div>
          <div>
            <p className="font-semibold text-ink">Mint your ChainCred NFT</p>
            <p className="mt-1 text-sm text-muted">Soulbound, non-transferable, uniquely yours.</p>
          </div>
        </div>
        <button
          onClick={mint}
          disabled={state === "connecting" || state === "minting" || state === "success"}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1D9E75] px-4 py-3 font-semibold text-white transition hover:bg-[#22b98a] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {state === "connecting" ? "Connecting" : state === "minting" ? "Minting" : state === "success" ? "Minted" : "Mint"}
        </button>
      </div>
      {message ? <p className={`mt-3 text-sm ${state === "error" ? "text-[#D85A30]" : "text-[#1D9E75]"}`}>{message}</p> : null}
      {txHash ? (
        <a
          href={`https://sepolia.etherscan.io/tx/${txHash}`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-2 text-sm text-[#378ADD]"
        >
          <span>View transaction</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
