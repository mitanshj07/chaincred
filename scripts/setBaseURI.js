const hre = require("hardhat");

async function main() {
  const address = process.env.CONTRACT_ADDRESS;
  const baseURI = process.env.BASE_TOKEN_URI || "https://chaincred-api.onrender.com/api/metadata/";
  if (!address) {
    throw new Error("CONTRACT_ADDRESS is required");
  }

  const chainCred = await hre.ethers.getContractAt("ChainCred", address);
  const tx = await chainCred.setBaseURI(baseURI);
  await tx.wait();
  console.log("Base URI updated:", baseURI);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
