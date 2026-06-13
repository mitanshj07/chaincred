// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IChainCred {
    struct ReputationData {
        uint8 defiScore;
        uint8 builderScore;
        uint8 daoScore;
        uint8 holderScore;
        uint8 longevityScore;
        uint16 overallScore;
        uint256 mintedAt;
    }

    event ChainCredMinted(address indexed wallet, uint256 tokenId, uint16 overallScore);
    event ReputationUpdated(uint256 indexed tokenId, uint16 newScore);

    function mint(address wallet, ReputationData memory data) external;
    function updateReputation(uint256 tokenId, ReputationData memory data) external;
    function getReputation(address wallet) external view returns (ReputationData memory);
    function hasChainCred(address wallet) external view returns (bool);
    function setUpdater(address updater) external;
    function setBaseURI(string memory uri) external;
}
