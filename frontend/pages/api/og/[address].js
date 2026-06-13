import { ImageResponse } from "@vercel/og";

export const config = {
  runtime: "edge"
};

function shortAddress(address = "") {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const parts = req.url.split("/");
  const address = parts[parts.length - 1].split("?")[0];
  const score = searchParams.get("score") || "DNA";
  const tier = searchParams.get("tier") || "On-chain reputation";

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "#0a0a0f",
          color: "#f6f4eb",
          display: "flex",
          flexDirection: "column",
          fontFamily: "Inter, Arial, sans-serif",
          height: "100%",
          justifyContent: "space-between",
          padding: 72,
          position: "relative",
          width: "100%"
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, rgba(55,138,221,.34), rgba(239,159,39,.24), transparent)",
            bottom: 0,
            left: 0,
            position: "absolute",
            right: 0,
            top: 0
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
          <div style={{ color: "#EF9F27", fontSize: 28, fontWeight: 800, letterSpacing: 8 }}>CHAINCRED</div>
          <div style={{ border: "1px solid rgba(246,244,235,.22)", borderRadius: 8, fontSize: 24, padding: "14px 18px" }}>Sepolia live</div>
        </div>
        <div style={{ alignItems: "center", display: "flex", gap: 56, position: "relative" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ color: "#888780", fontSize: 28, marginBottom: 18 }}>{shortAddress(address)}</div>
            <div style={{ fontSize: 82, fontWeight: 900, letterSpacing: 0, lineHeight: 1.05 }}>On-chain reputation DNA</div>
            <div style={{ color: "#d4d0c3", fontSize: 32, marginTop: 26 }}>{tier}</div>
          </div>
          <div
            style={{
              alignItems: "center",
              background: "rgba(246,244,235,.92)",
              borderRadius: 14,
              color: "#0a0a0f",
              display: "flex",
              flexDirection: "column",
              height: 250,
              justifyContent: "center",
              minWidth: 250
            }}
          >
            <div style={{ fontSize: 86, fontWeight: 900 }}>{score}</div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 4 }}>SCORE</div>
          </div>
        </div>
        <div style={{ color: "#888780", fontSize: 24, position: "relative" }}>chaincred-omega.vercel.app</div>
      </div>
    ),
    { height: 630, width: 1200 }
  );
}
