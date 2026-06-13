const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function DNAVisual({ address, className = "" }) {
  if (!address) return null;

  return (
    <div className={`soft-ring relative overflow-hidden rounded-md bg-[#0a0a0f] ${className}`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#f6f4eb]/50 to-transparent" />
      <img
        src={`${API_URL}/api/dna/${address}`}
        alt="ChainCred DNA visual"
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 h-px bg-gradient-to-r from-transparent via-[#378ADD]/70 to-transparent" />
    </div>
  );
}
