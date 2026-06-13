const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ChainCred", function () {
  const baseURI = "https://chaincred-api.onrender.com/api/metadata/";

  async function deployFixture() {
    const [owner, wallet, other, updater] = await ethers.getSigners();
    const ChainCred = await ethers.getContractFactory("ChainCred");
    const chainCred = await ChainCred.deploy(baseURI);
    await chainCred.waitForDeployment();

    const data = {
      defiScore: 50,
      builderScore: 70,
      daoScore: 25,
      holderScore: 40,
      longevityScore: 80,
      overallScore: 56,
      mintedAt: 0
    };

    return { chainCred, owner, wallet, other, updater, data };
  }

  it("mints one soulbound ChainCred per wallet", async function () {
    const { chainCred, wallet, data } = await deployFixture();

    await expect(chainCred.mint(wallet.address, data))
      .to.emit(chainCred, "ChainCredMinted")
      .withArgs(wallet.address, 1, 56);

    expect(await chainCred.hasChainCred(wallet.address)).to.equal(true);
    expect(await chainCred.walletToTokenId(wallet.address)).to.equal(1n);
    expect(await chainCred.tokenURI(1)).to.equal(`${baseURI}1`);
    await expect(chainCred.mint(wallet.address, data)).to.be.revertedWith("ChainCred: already minted");
  });

  it("restricts minting and updates to updater", async function () {
    const { chainCred, wallet, other, updater, data } = await deployFixture();

    await expect(chainCred.connect(other).mint(wallet.address, data)).to.be.revertedWith("ChainCred: caller is not updater");
    await chainCred.setUpdater(updater.address);
    await chainCred.connect(updater).mint(wallet.address, data);

    const updated = { ...data, overallScore: 88, mintedAt: 0 };
    await expect(chainCred.connect(updater).updateReputation(1, updated))
      .to.emit(chainCred, "ReputationUpdated")
      .withArgs(1, 88);

    const reputation = await chainCred.getReputation(wallet.address);
    expect(reputation.overallScore).to.equal(88);
  });

  it("reverts transfer and approval flows", async function () {
    const { chainCred, wallet, other, data } = await deployFixture();

    await chainCred.mint(wallet.address, data);
    await expect(chainCred.connect(wallet).transferFrom(wallet.address, other.address, 1)).to.be.revertedWith("ChainCred: soulbound - non-transferable");
    await expect(chainCred.connect(wallet).safeTransferFrom(wallet.address, other.address, 1)).to.be.revertedWith("ChainCred: soulbound - non-transferable");
    await expect(chainCred.connect(wallet).approve(other.address, 1)).to.be.revertedWith("ChainCred: soulbound - non-transferable");
    await expect(chainCred.connect(wallet).setApprovalForAll(other.address, true)).to.be.revertedWith("ChainCred: soulbound - non-transferable");
  });
});
