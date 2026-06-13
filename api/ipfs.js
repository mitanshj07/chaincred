const PINATA_GATEWAY = "https://gateway.pinata.cloud/ipfs";
const PINATA_JSON_URL = "https://api.pinata.cloud/pinning/pinJSONToIPFS";
const PINATA_FILE_URL = "https://api.pinata.cloud/pinning/pinFileToIPFS";

function pinataHeaders(contentType) {
  const apiKey = process.env.PINATA_API_KEY;
  const secretKey = process.env.PINATA_SECRET_KEY;

  if (!apiKey || !secretKey) {
    return null;
  }

  return {
    pinata_api_key: apiKey,
    pinata_secret_api_key: secretKey,
    ...(contentType ? { "Content-Type": contentType } : {})
  };
}

function gatewayUrl(ipfsHash) {
  return `${PINATA_GATEWAY}/${ipfsHash}`;
}

function skipped(reason) {
  return {
    metadata: null,
    image: null,
    skipped: true,
    reason
  };
}

async function uploadSvg(svg, address) {
  const headers = pinataHeaders();
  if (!headers) {
    throw new Error("PINATA_API_KEY and PINATA_SECRET_KEY are not configured");
  }

  const form = new FormData();
  const filename = `chaincred-${address.toLowerCase()}.svg`;
  const svgFile = new Blob([Buffer.from(svg)], { type: "image/svg+xml" });

  form.append("file", svgFile, filename);
  form.append("pinataMetadata", JSON.stringify({ name: filename }));

  const response = await fetch(PINATA_FILE_URL, {
    method: "POST",
    headers,
    body: form
  });

  if (!response.ok) {
    throw new Error(`Pinata SVG upload failed with HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (!payload.IpfsHash) {
    throw new Error("Pinata SVG upload did not return IpfsHash");
  }

  return {
    ipfsHash: payload.IpfsHash,
    uri: `ipfs://${payload.IpfsHash}`,
    gatewayUrl: gatewayUrl(payload.IpfsHash)
  };
}

async function uploadMetadata(metadata) {
  const headers = pinataHeaders("application/json");
  if (!headers) {
    throw new Error("PINATA_API_KEY and PINATA_SECRET_KEY are not configured");
  }

  const response = await fetch(PINATA_JSON_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(metadata)
  });

  if (!response.ok) {
    throw new Error(`Pinata metadata upload failed with HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (!payload.IpfsHash) {
    throw new Error("Pinata metadata upload did not return IpfsHash");
  }

  return {
    ipfsHash: payload.IpfsHash,
    uri: `ipfs://${payload.IpfsHash}`,
    gatewayUrl: gatewayUrl(payload.IpfsHash)
  };
}

async function uploadChainCredAssets({ metadata, svg, address }) {
  if (!process.env.PINATA_API_KEY || !process.env.PINATA_SECRET_KEY) {
    return skipped("PINATA_API_KEY and PINATA_SECRET_KEY are not configured");
  }

  try {
    const image = await uploadSvg(svg, address);
    const pinnedMetadata = {
      ...metadata,
      image: image.gatewayUrl
    };
    const metadataUpload = await uploadMetadata(pinnedMetadata);

    return {
      metadata: metadataUpload,
      image,
      skipped: false
    };
  } catch (error) {
    console.warn("[IPFS] Pinata upload failed:", error.message);
    return skipped(error.message);
  }
}

module.exports = {
  uploadChainCredAssets,
  uploadMetadata,
  uploadSvg
};
