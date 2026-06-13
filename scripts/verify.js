const hre = require("hardhat");

async function main() {
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) {
    throw new Error("CONTRACT_ADDRESS is required");
  }

  const baseURI = process.env.BASE_TOKEN_URI || "https://chaincred-api.onrender.com/api/metadata/";
  await hre.run("verify:verify", {
    address,
    constructorArguments: [baseURI]
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
