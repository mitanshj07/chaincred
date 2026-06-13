# CHAINCRED

On-chain reputation DNA for Ethereum wallets.

ChainCred reads a wallet's Sepolia activity, scores it across DeFi, builder, DAO, holder, and longevity dimensions, then renders a deterministic generative SVG DNA fingerprint. The fingerprint can be minted as a soulbound ERC-721 reputation NFT.

## Live Links

These are filled after deployment:

| Surface | URL |
| --- | --- |
| Frontend | `https://chaincred-omega.vercel.app` |
| API | `https://chaincred-api.vercel.app` |
| Contract | `https://sepolia.etherscan.io/address/0x11168E78cfa3F5a41DE26d1a0Da7005d11DE6E27` |

## How It Works

1. Fetch wallet history from Etherscan and Alchemy.
2. Compute five deterministic reputation dimensions.
3. Generate a wallet-unique SVG DNA strand.
4. Mint the result as a non-transferable ERC-721 on Sepolia.

## Tech Stack

| Layer | Stack |
| --- | --- |
| Smart contracts | Solidity, Hardhat, OpenZeppelin ERC-721 |
| API | Express, ethers v6, Alchemy SDK, Etherscan API |
| Frontend | Next.js, Tailwind CSS, Chart.js |
| Storage | API metadata endpoint with optional Pinata IPFS upload |
| Network | Sepolia testnet |

## Local Setup

```bash
npm install
cd frontend && npm install && cd ..
cp .env.example .env
cp frontend/.env.example frontend/.env.local
```

Fill `.env` with:

```bash
ALCHEMY_API_KEY=
ALCHEMY_SEPOLIA_URL=https://eth-sepolia.g.alchemy.com/v2/<key>
ETHERSCAN_API_KEY=
DEPLOYER_PRIVATE_KEY=
UPDATER_PRIVATE_KEY=
CONTRACT_ADDRESS=
PINATA_API_KEY=
PINATA_SECRET_KEY=
PORT=3001
PUBLIC_API_URL=http://localhost:3001
PUBLIC_APP_URL=http://localhost:3000
```

Run the contract checks:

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

Open `http://localhost:3000`.

## Deployment

Deploy the contract:

```bash
npm run deploy
```

Deploy the API to Render using:

```bash
npm install
node api/index.js
```

Deploy the frontend to Vercel from `frontend/` with:

```bash
NEXT_PUBLIC_CONTRACT_ADDRESS=<contract>
NEXT_PUBLIC_API_URL=https://chaincred-api.vercel.app
NEXT_PUBLIC_CHAIN_ID=11155111
```

After Render is live, update the contract metadata base URI:

```bash
BASE_TOKEN_URI=https://chaincred-api.vercel.app/api/metadata/ npm run set-base-uri
```

## Screenshots

Add landing, profile, DNA SVG, and mint flow screenshots after the first live deployment.

Built for ETH DevCon 2025 - Mumbai.
