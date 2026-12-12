const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("====================================================");
  console.log("       DEPLOYING CHAINSHIELD SMART CONTRACT         ");
  console.log("====================================================");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer address:", deployer.address);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deployer balance:", hre.ethers.formatEther(balance), "ETH");

  const ChainShieldAnchor = await hre.ethers.getContractFactory("ChainShieldAnchor");
  console.log("Deploying ChainShieldAnchor...");
  const anchor = await ChainShieldAnchor.deploy();
  await anchor.waitForDeployment();

  const contractAddress = await anchor.getAddress();
  const txHash = anchor.deploymentTransaction() ? anchor.deploymentTransaction().hash : "N/A";
  const blockNumber = await hre.ethers.provider.getBlockNumber();

  console.log("ChainShieldAnchor deployed to:", contractAddress);
  console.log("Transaction Hash:", txHash);
  console.log("Block Number:", blockNumber);

  const deploymentData = {
    contractAddress,
    transactionHash: txHash,
    blockNumber,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    networkName: hre.network.name,
    deployerAddress: deployer.address,
    deployedAt: new Date().toISOString(),
  };

  // Ensure directories exist
  const frontendDir = path.resolve(__dirname, "../src/contracts");
  const serverDir = path.resolve(__dirname, "../server/contracts");
  if (!fs.existsSync(serverDir)) {
    fs.mkdirSync(serverDir, { recursive: true });
  }

  // Save deployment metadata
  fs.writeFileSync(
    path.join(frontendDir, "deployed-contract.json"),
    JSON.stringify(deploymentData, null, 2)
  );
  fs.writeFileSync(
    path.join(serverDir, "deployed-contract.json"),
    JSON.stringify(deploymentData, null, 2)
  );

  // Copy ABI from artifacts
  const artifactPath = path.resolve(
    __dirname,
    "../artifacts/src/contracts/ChainShieldAnchor.sol/ChainShieldAnchor.json"
  );
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    fs.writeFileSync(
      path.join(frontendDir, "ChainShieldAnchorABI.json"),
      JSON.stringify(artifact.abi, null, 2)
    );
    fs.writeFileSync(
      path.join(serverDir, "ChainShieldAnchorABI.json"),
      JSON.stringify(artifact.abi, null, 2)
    );
  }

  console.log("Deployment configuration saved to src/contracts and server/contracts.");
  console.log("====================================================\n");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
