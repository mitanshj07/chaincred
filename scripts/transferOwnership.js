const hre = require("hardhat");

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const newOwner = process.env.NEW_WALLET_ADDRESS;

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS is required");
  }
  if (!newOwner || !hre.ethers.isAddress(newOwner)) {
    throw new Error("NEW_WALLET_ADDRESS must be a valid address");
  }

  const chainCred = await hre.ethers.getContractAt("ChainCred", contractAddress);
  const ownerTx = await chainCred.transferOwnership(newOwner);
  await ownerTx.wait();

  if (typeof chainCred.setUpdater === "function") {
    const updaterTx = await chainCred.setUpdater(newOwner);
    await updaterTx.wait();
  }

  console.log(`Ownership transferred to ${newOwner}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
