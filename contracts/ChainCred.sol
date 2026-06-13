// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "./interfaces/IChainCred.sol";

contract ChainCred is ERC721, Ownable, IChainCred {
    using Strings for uint256;

    uint256 private _tokenIdCounter = 1;
    string private _baseTokenURI;

    mapping(address => uint256) public walletToTokenId;
    mapping(uint256 => ReputationData) public tokenReputation;
    mapping(uint256 => uint256) public lastUpdated;
    address public updater;

    modifier onlyUpdater() {
        require(msg.sender == updater, "ChainCred: caller is not updater");
        _;
    }

    constructor(string memory baseURI) ERC721("ChainCred", "CCRED") Ownable(msg.sender) {
        _baseTokenURI = baseURI;
        updater = msg.sender;
    }

    function mint(address wallet, ReputationData memory data) external onlyUpdater {
        require(wallet != address(0), "ChainCred: zero wallet");
        require(walletToTokenId[wallet] == 0, "ChainCred: already minted");

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(wallet, tokenId);

        if (data.mintedAt == 0) {
            data.mintedAt = block.timestamp;
        }

        tokenReputation[tokenId] = data;
        walletToTokenId[wallet] = tokenId;
        lastUpdated[tokenId] = block.timestamp;

        emit ChainCredMinted(wallet, tokenId, data.overallScore);
    }

    function updateReputation(uint256 tokenId, ReputationData memory data) external onlyUpdater {
        require(_ownerOf(tokenId) != address(0), "ChainCred: nonexistent token");
        if (data.mintedAt == 0) {
            data.mintedAt = tokenReputation[tokenId].mintedAt;
        }

        tokenReputation[tokenId] = data;
        lastUpdated[tokenId] = block.timestamp;

        emit ReputationUpdated(tokenId, data.overallScore);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "ChainCred: nonexistent token");
        return string.concat(_baseTokenURI, tokenId.toString());
    }

    function getReputation(address wallet) external view returns (ReputationData memory) {
        uint256 tokenId = walletToTokenId[wallet];
        return tokenReputation[tokenId];
    }

    function hasChainCred(address wallet) external view returns (bool) {
        return walletToTokenId[wallet] != 0;
    }

    function setUpdater(address _updater) external onlyOwner {
        require(_updater != address(0), "ChainCred: zero updater");
        updater = _updater;
    }

    function setBaseURI(string memory uri) external onlyOwner {
        _baseTokenURI = uri;
    }

    function transferFrom(address, address, uint256) public pure override {
        revert("ChainCred: soulbound - non-transferable");
    }

    function safeTransferFrom(address, address, uint256, bytes memory) public pure override {
        revert("ChainCred: soulbound - non-transferable");
    }

    function approve(address, uint256) public pure override {
        revert("ChainCred: soulbound - non-transferable");
    }

    function setApprovalForAll(address, bool) public pure override {
        revert("ChainCred: soulbound - non-transferable");
    }
}
