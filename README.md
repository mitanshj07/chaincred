<p align="center">
  <img src="https://chaincred-omega.vercel.app/api/og/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41?score=17&tier=Genesis" alt="ChainCred on-chain reputation DNA preview" width="100%" />
</p>

<h1 align="center">ChainCred</h1>

<p align="center">
  <strong>On-chain reputation DNA for Ethereum wallets.</strong>
</p>

<p align="center">
  Turn any wallet into a visual, shareable, AI-explained, soulbound reputation credential.
</p>

<p align="center">
  <a href="https://chaincred-omega.vercel.app"><strong>Live App</strong></a>
  ·
  <a href="https://chaincred-omega.vercel.app/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41"><strong>Example Profile</strong></a>
  ·
  <a href="https://chaincred-omega.vercel.app/compare/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"><strong>Compare Wallets</strong></a>
  ·
  <a href="https://sepolia.etherscan.io/address/0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27"><strong>Verified Contract</strong></a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=nextdotjs" />
  <img alt="Solidity" src="https://img.shields.io/badge/Solidity-Soulbound%20NFT-363636?style=for-the-badge&logo=solidity" />
  <img alt="Sepolia" src="https://img.shields.io/badge/Sepolia-Live-627EEA?style=for-the-badge&logo=ethereum" />
  <img alt="Etherscan v2" src="https://img.shields.io/badge/Etherscan%20API-v2-21325B?style=for-the-badge" />
  <img alt="Groq" src="https://img.shields.io/badge/Groq-AI%20Summaries-F55036?style=for-the-badge" />
</p>

---

## The One-Line Pitch

Wallets have resumes. ChainCred makes them visible.

ChainCred reads public on-chain behavior, computes a five-axis reputation score, generates a unique DNA-style visual credential, explains the wallet with AI, and lets the user mint the result as a non-transferable ERC-721 reputation NFT.

It is a live Web3 reputation layer designed for hackathon judging, wallet portfolios, creator pages, DAO contributor profiles, and anyone who wants a public proof of on-chain activity that looks good enough to share.

## Try It In 30 Seconds

| Action | Link |
| --- | --- |
| Open the app | https://chaincred-omega.vercel.app |
| Inspect a live profile | https://chaincred-omega.vercel.app/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41 |
| Compare two wallets | https://chaincred-omega.vercel.app/compare/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 |
| View a share badge | https://chaincred-omega.vercel.app/api/badge/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41 |
| Hit the API | https://chaincred-api.vercel.app/health |
| Verify the contract | https://sepolia.etherscan.io/address/0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27 |

## What ChainCred Ships

| Feature | What it does | Why it matters |
| --- | --- | --- |
| Wallet reputation scoring | Scores wallets across DeFi, Builder, DAO, Holder, and Longevity axes | Converts raw wallet history into a simple profile |
| Generative DNA SVG | Creates a deterministic visual identity for every address | Makes reputation memorable, shareable, and mintable |
| Soulbound minting | Mints a non-transferable ERC-721 on Sepolia | Reputation should be earned, not traded |
| AI wallet summary | Uses Groq to explain the profile in plain language | Makes scores legible to humans, not just charts |
| Multi-chain scoring | Uses Etherscan API v2 for Ethereum, Polygon, and Base testnets | Expands reputation beyond one network |
| Wallet comparison | Radar overlay and score deltas for two wallets | Great for demos, DAO screening, and social sharing |
| ENS support | Search by ENS and reverse-resolve profile identity | Makes wallet UX feel human |
| Activity heatmap | Shows recent transaction cadence | Gives users an instant read on consistency |
| Score history | Tracks score changes locally in the browser | Makes repeat visits meaningful |
| Embeddable badge | Shields-style SVG badge and iframe widget | Lets users bring ChainCred anywhere |
| OG share cards | Dynamic preview images for social links | Optimized for clicks and demos |
| Email milestones | Vercel cron + Resend tier-change notification route | Turns reputation into a live product loop |
| Pinata IPFS | Pins metadata JSON and SVG assets on mint | Gives minted credentials portable metadata |

## Product Screens

The live app is the best screenshot. These routes are intentionally shareable:

- Landing: https://chaincred-omega.vercel.app
- Profile: https://chaincred-omega.vercel.app/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41
- Compare: https://chaincred-omega.vercel.app/compare/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
- Widget: https://chaincred-omega.vercel.app/widget/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41
- OG Card: https://chaincred-omega.vercel.app/api/og/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41?score=17&tier=Genesis

## How It Works

```mermaid
flowchart LR
  A["User enters address or ENS"] --> B["Next.js profile page"]
  B --> C["ChainCred API"]
  C --> D["Etherscan API v2"]
  C --> E["Alchemy optional asset data"]
  C --> F["Groq AI summary"]
  C --> G["Score engine"]
  G --> H["DNA SVG generator"]
  H --> I["Profile, badge, OG card, widget"]
  I --> J["Soulbound mint"]
  J --> K["Pinata IPFS metadata"]
  J --> L["Sepolia ChainCred contract"]
```

## Scoring Model

ChainCred intentionally avoids black-box reputation. The score is deterministic and explainable.

| Dimension | Signals |
| --- | --- |
| DeFi | Protocol interactions, token movement, active contract usage |
| Builder | Contracts deployed, unique contracts called, technical activity patterns |
| DAO | Governance-like interaction diversity and repeated protocol usage |
| Holder | Native balance, token diversity, NFT ownership |
| Longevity | Wallet age, transaction count, activity consistency |

The overall score is a weighted blend:

```txt
overall =
  DeFi * 0.30 +
  Builder * 0.25 +
  DAO * 0.15 +
  Holder * 0.15 +
  Longevity * 0.15
```

Tiers:

| Score | Tier |
| --- | --- |
| 95-100 | Legend |
| 80-94 | Protocol |
| 60-79 | Veteran |
| 40-59 | Contributor |
| 20-39 | Explorer |
| 0-19 | Genesis |

## Architecture

| Layer | Implementation |
| --- | --- |
| Smart contract | Solidity, Hardhat, OpenZeppelin ERC-721 |
| NFT behavior | Soulbound, one credential per wallet |
| API | Express on Vercel serverless functions |
| Scoring data | Etherscan API v2, optional Alchemy asset data |
| AI | Groq `llama-3.1-8b-instant` |
| Notifications | Resend + Vercel cron |
| IPFS | Pinata REST API |
| Frontend | Next.js, Tailwind CSS, Chart.js, lucide-react |
| Deployment | Vercel API project + Vercel frontend project |

## Contract

| Item | Value |
| --- | --- |
| Network | Sepolia |
| Contract | `0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27` |
| Etherscan | https://sepolia.etherscan.io/address/0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27 |
| Token standard | ERC-721 |
| Transferability | Soulbound |
| Metadata base URI | `https://chaincred-api.vercel.app/api/metadata/` |

## API Reference

Base URL:

```txt
https://chaincred-api.vercel.app
```

### Score A Wallet

```bash
curl https://chaincred-api.vercel.app/api/score/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41
```

Returns:

```json
{
  "address": "0xF2838E9976FEd502dfe2B247aa398F1628d8fB41",
  "scores": {
    "defiScore": 24,
    "builderScore": 32,
    "daoScore": 2,
    "holderScore": 11,
    "longevityScore": 2,
    "overallScore": 17,
    "tierLabel": "Genesis"
  }
}
```

### Multi-chain Score

```bash
curl https://chaincred-api.vercel.app/api/multiscore/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41
```

Returns Ethereum, Polygon, Base, active chains, configured chains, and aggregate cross-chain score.

### AI Summary

```bash
curl https://chaincred-api.vercel.app/api/summary/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41
```

Uses Groq in production and falls back gracefully if the provider is unavailable.

### DNA SVG

```bash
curl https://chaincred-api.vercel.app/api/dna/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41
```

### Mint

```bash
curl -X POST https://chaincred-api.vercel.app/api/mint \
  -H "Content-Type: application/json" \
  -d '{"address":"0xF2838E9976FEd502dfe2B247aa398F1628d8fB41"}'
```

### Watch Wallet

```bash
curl -X POST https://chaincred-api.vercel.app/api/watch \
  -H "Content-Type: application/json" \
  -d '{"address":"0xF2838E9976FEd502dfe2B247aa398F1628d8fB41","email":"you@example.com"}'
```

## Embeds

Markdown badge:

```md
[![ChainCred](https://chaincred-omega.vercel.app/api/badge/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41)](https://chaincred-omega.vercel.app/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41)
```

Iframe widget:

```html
<iframe
  src="https://chaincred-omega.vercel.app/widget/0xF2838E9976FEd502dfe2B247aa398F1628d8fB41"
  width="360"
  height="560"
  style="border:0;border-radius:8px;overflow:hidden">
</iframe>
```

## Why This Is Useful

Web3 identity is usually fragmented across explorers, token pages, NFT marketplaces, governance tools, and dashboards. ChainCred compresses that mess into one profile that can be read in seconds.

Use cases:

- DAO contributor reputation
- Wallet portfolio pages
- Hackathon participant proof
- Sybil-resistant community gating experiments
- On-chain builder resumes
- Social proof for creators and collectors
- Reputation widgets for Web3 apps

## Engagement Loops

ChainCred is designed to be shared:

- Every profile has a dynamic OG card.
- Every wallet gets a visual identity.
- Compare pages create natural social tension.
- Badges make profiles portable.
- Minting turns a profile into a collectible credential.
- Email milestones invite users back when their tier changes.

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

Run contract checks:

```bash
npm run compile
npm test
```

Run the API:

```bash
npm run api
```

Run the frontend:

```bash
cd frontend
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Deployment Notes

Required API env vars live in `.env.example`.

Required frontend env vars live in `frontend/.env.example`.

API and frontend are deployed as separate Vercel projects:

| Project | URL |
| --- | --- |
| API | https://chaincred-api.vercel.app |
| Frontend | https://chaincred-omega.vercel.app |

After contract deployment, set the metadata base URI:

```bash
BASE_TOKEN_URI=https://chaincred-api.vercel.app/api/metadata/ npm run set-base-uri
```

## Roadmap

- Persist watchlists in Redis, Supabase, Postgres, or Vercel KV
- Add more chains supported by Etherscan API v2
- Add GitHub contribution signals for builder scoring
- Add DAO governance-specific contract labels
- Add public leaderboard persistence
- Add Farcaster and Lens share cards
- Add wallet-owned profile customization
- Add zero-knowledge reputation experiments

## Security Notes

- Never commit `.env`, private keys, or provider secrets.
- Rotate any key that has been pasted into chat, screenshots, or logs.
- Use a dedicated deployer/updater wallet for testnet minting.
- Keep production ownership and updater roles separated.
- Treat this as a testnet build until keys, ownership, persistence, and monitoring are production-hardened.

## Built For

ETH DevCon 2025 - Mumbai.

If this project sparks an idea, star it, fork it, compare your wallet, and mint your ChainCred.
