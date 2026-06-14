# ChainCred

**On-chain reputation DNA for Ethereum wallets.**

ChainCred turns wallet activity into a visual, shareable reputation profile. It scores any wallet across DeFi, builder, DAO, holder, and longevity signals, renders a deterministic DNA-style credential, and lets users mint it as a soulbound ERC-721 on Sepolia.

[Live app](https://chaincred-omega.vercel.app) · [API](https://chaincred-api.vercel.app) · [Verified contract](https://sepolia.etherscan.io/address/0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27)

## Why It Stands Out

- **Instant wallet reputation** from public on-chain history
- **Generative DNA visual** unique to each address
- **Soulbound NFT minting** for non-transferable reputation proof
- **AI reputation summaries** powered by Groq
- **Multi-chain scoring** via Etherscan API v2 for Ethereum, Polygon, and Base testnets
- **Comparison mode** with overlaid radar charts and score deltas
- **Embeddable badges and widgets** for profiles, portfolios, and hackathon demos
- **OG share cards** for polished social sharing
- **Milestone alerts** through a Vercel cron + Resend notification path

## Live Demo

| Surface | URL |
| --- | --- |
| App | https://chaincred-omega.vercel.app |
| Example profile | https://chaincred-omega.vercel.app/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41 |
| Wallet compare | https://chaincred-omega.vercel.app/compare/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 |
| Badge SVG | https://chaincred-omega.vercel.app/api/badge/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41 |
| API health | https://chaincred-api.vercel.app/health |
| Contract | https://sepolia.etherscan.io/address/0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27 |

## Product Flow

1. User enters an address or ENS name.
2. API fetches wallet activity through Etherscan v2 and optional Alchemy asset data.
3. ChainCred computes five reputation dimensions plus an overall tier.
4. The frontend renders a DNA credential, radar chart, heatmap, AI summary, and embed tools.
5. User can mint a soulbound ChainCred NFT on Sepolia.

## Tech Stack

| Layer | Stack |
| --- | --- |
| Smart contracts | Solidity, Hardhat, OpenZeppelin ERC-721 |
| API | Express, ethers v6, Etherscan API v2, Pinata, Groq, Resend |
| Frontend | Next.js, Tailwind CSS, Chart.js, lucide-react |
| Storage | Pinata IPFS for pinned metadata/images plus live API metadata |
| Network | Sepolia, Polygon Amoy, Base Sepolia |
| Deploy | Vercel API + Vercel frontend |

## API Highlights

```bash
GET /api/score/:address
GET /api/multiscore/:address
GET /api/summary/:address
GET /api/dna/:address
GET /api/metadata/:addressOrToken
POST /api/mint
POST /api/watch
GET /api/cron/rescore
```

## Local Setup

```bash
npm install
cd frontend && npm install && cd ..
cp .env.example .env
cp frontend/.env.example frontend/.env.local
```

Fill `.env` with your own keys:

```bash
ALCHEMY_API_KEY=
ALCHEMY_SEPOLIA_URL=https://eth-sepolia.g.alchemy.com/v2/<key>
ETHERSCAN_API_KEY=
DEPLOYER_PRIVATE_KEY=
UPDATER_PRIVATE_KEY=
CONTRACT_ADDRESS=
PINATA_API_KEY=
PINATA_SECRET_KEY=
GROQ_API_KEY=
RESEND_API_KEY=
EMAIL_FROM=
PUBLIC_API_URL=http://localhost:3001
PUBLIC_APP_URL=http://localhost:3000
```

Run checks:

```bash
npm run compile
npm test
```

Run locally:

```bash
npm run api
cd frontend
npm run dev
```

Open `http://localhost:3000`.

## Deployment

API and frontend are deployed on Vercel. Required production environment variables are listed in `.env.example` and `frontend/.env.example`.

After contract deployment, set metadata base URI:

```bash
BASE_TOKEN_URI=https://chaincred-api.vercel.app/api/metadata/ npm run set-base-uri
```

## Security Notes

- Never commit `.env`, private keys, or provider secrets.
- Rotate any key that has been pasted into chat or logs.
- Use a dedicated deployer/updater wallet for testnet minting.
- For persistent production alerts, replace the in-memory watch map with Redis, Postgres, Supabase, or Vercel KV.

## Built For

ETH DevCon 2025 - Mumbai.
