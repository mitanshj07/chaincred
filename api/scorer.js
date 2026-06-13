const TIERS = [
  { min: 95, tier: "legend", tierLabel: "Legend" },
  { min: 80, tier: "protocol", tierLabel: "Protocol" },
  { min: 60, tier: "veteran", tierLabel: "Veteran" },
  { min: 40, tier: "contributor", tierLabel: "Contributor" },
  { min: 20, tier: "explorer", tierLabel: "Explorer" },
  { min: 0, tier: "genesis", tierLabel: "Genesis" }
];

function clampScore(value) {
  return Math.round(Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0)));
}

function getTier(overallScore) {
  return TIERS.find((tier) => overallScore >= tier.min) || TIERS[TIERS.length - 1];
}

function computeScores(walletData) {
  const protocolPoints = Math.min(walletData.defiProtocolCount * 15, 50);
  const txPoints = Math.min(walletData.totalTxCount / 5, 30);
  const tokenPoints = Math.min(walletData.uniqueTokensHeld * 4, 20);
  const defiScore = clampScore(protocolPoints + txPoints + tokenPoints);

  const deployPoints = Math.min(walletData.contractsDeployed * 30, 60);
  const contractCallPoints = Math.min(walletData.uniqueContractsCalled * 2, 30);
  const diversityBonus = walletData.uniqueContractsCalled > 20 ? 10 : 0;
  const builderScore = clampScore(deployPoints + contractCallPoints + diversityBonus);

  const daoRaw = walletData.uniqueContractsCalled > 5
    ? Math.min(walletData.uniqueContractsCalled * 3, 100)
    : walletData.totalTxCount / 2;
  const daoScore = clampScore(daoRaw);

  const ethPoints = Math.min(Math.floor(walletData.ethBalance) * 10, 40);
  const nftPoints = Math.min(walletData.nftCount * 5, 30);
  const tokenDiversityPoints = Math.min(walletData.uniqueTokensHeld * 3, 30);
  const holderScore = clampScore(ethPoints + nftPoints + tokenDiversityPoints);

  const agePoints = Math.min(walletData.walletAgeInDays / 3.65, 50);
  const activityPoints = Math.min(walletData.totalTxCount / 2, 30);
  const activeRangeSeconds = (walletData.lastTxTimestamp || 0) - (walletData.firstTxTimestamp || 0);
  const consistencyBonus = activeRangeSeconds > 30 * 24 * 60 * 60 && walletData.totalTxCount > 10 ? 20 : 0;
  const longevityScore = clampScore(agePoints + activityPoints + consistencyBonus);

  const overallScore = clampScore(
    defiScore * 0.30 +
    builderScore * 0.25 +
    daoScore * 0.15 +
    holderScore * 0.15 +
    longevityScore * 0.15
  );

  const tier = getTier(overallScore);

  return {
    defiScore,
    builderScore,
    daoScore,
    holderScore,
    longevityScore,
    overallScore,
    tier: tier.tier,
    tierLabel: tier.tierLabel,
    breakdown: {
      defi: { score: defiScore, components: { protocolPoints, txPoints, tokenPoints } },
      builder: { score: builderScore, components: { deployPoints, contractCallPoints, diversityBonus } },
      dao: { score: daoScore, components: { patternPoints: daoRaw } },
      holder: { score: holderScore, components: { ethPoints, nftPoints, tokenDiversityPoints } },
      longevity: { score: longevityScore, components: { agePoints, activityPoints, consistencyBonus } }
    }
  };
}

module.exports = {
  computeScores,
  getTier
};
