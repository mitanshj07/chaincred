import { Boxes, Clock3, FileCode2, WalletCards } from "lucide-react";

export default function ActivityTimeline({ walletData }) {
  const stats = [
    ["Transactions", walletData.totalTxCount ?? walletData.txCount ?? 0, Boxes],
    ["Contracts deployed", walletData.contractsDeployed ?? 0, FileCode2],
    ["NFTs owned", walletData.nftCount ?? 0, WalletCards],
    ["Wallet age", `${walletData.walletAgeInDays ?? 0}d`, Clock3]
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map(([label, value, Icon]) => (
        <div key={label} className="glass-panel rounded-md p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <Icon className="h-4 w-4 text-[#EF9F27]" aria-hidden="true" />
          </div>
          <p className="mono mt-3 text-2xl font-bold text-ink">{value}</p>
        </div>
      ))}
    </div>
  );
}
