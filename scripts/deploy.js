const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function appendEnv(filePath, key, value) {
  const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const lines = existing.split(/\r?\n/).filter((line) => line && !line.startsWith(`${key}=`));
  lines.push(`${key}=${value}`);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${lines.join("\n")}\n`);
}

async function main() {
  const baseURI = process.env.BASE_TOKEN_URI || "https://chaincred-api.onrender.com/api/metadata/";
  const ChainCred = await hre.ethers.getContractFactory("ChainCred");
  const contract = await ChainCred.deploy(baseURI);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("ChainCred deployed to:", address);
  console.log("Etherscan:", `https://sepolia.etherscan.io/address/${address}`);

  await appendEnv(path.join(__dirname, "..", ".env"), "CONTRACT_ADDRESS", address);
  await appendEnv(path.join(__dirname, "..", "api", ".env"), "CONTRACT_ADDRESS", address);
  await appendEnv(path.join(__dirname, "..", "frontend", ".env.local"), "NEXT_PUBLIC_CONTRACT_ADDRESS", address);

  if (process.env.ETHERSCAN_API_KEY) {
    try {
      await hre.run("verify:verify", {
        address,
        constructorArguments: [baseURI]
      });
    } catch (error) {
      console.warn("Verification skipped or failed:", error.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
