import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("🚀 Deploying Voting contract...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📋 Deployer address:", deployer.address);
  console.log(
    "💰 Deployer balance:",
    hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)),
    "ETH\n"
  );

  // Deploy the contract
  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();
  await voting.waitForDeployment();

  const contractAddress = await voting.getAddress();
  console.log("✅ Voting contract deployed to:", contractAddress);
  console.log("👤 Contract owner:", deployer.address);

  // ── Save deployment info for frontend & backend ──
  const deploymentInfo = {
    contractAddress: contractAddress,
    ownerAddress: deployer.address,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployedAt: new Date().toISOString(),
  };

  // Save to blockchain/deployments/
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(deploymentsDir, "deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Copy ABI to a shared location
  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "Voting.sol",
    "Voting.json"
  );

  // Wait for artifacts to be generated
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    const abiInfo = {
      abi: artifact.abi,
      contractAddress: contractAddress,
    };

    // Save to frontend
    const frontendDir = path.join(__dirname, "..", "..", "frontend", "src", "utils");
    if (!fs.existsSync(frontendDir)) {
      fs.mkdirSync(frontendDir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(frontendDir, "contractData.json"),
      JSON.stringify(abiInfo, null, 2)
    );
    console.log("📄 ABI + address saved to frontend/src/utils/contractData.json");

    // Save to backend
    const backendDir = path.join(__dirname, "..", "..", "backend", "config");
    if (!fs.existsSync(backendDir)) {
      fs.mkdirSync(backendDir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(backendDir, "contractData.json"),
      JSON.stringify(abiInfo, null, 2)
    );
    console.log("📄 ABI + address saved to backend/config/contractData.json");
  }

  console.log("\n🎉 Deployment complete!");
  console.log("─".repeat(50));
  console.log("Next steps:");
  console.log("  1. cd ../backend && npm install && node server.js");
  console.log("  2. cd ../frontend && npm install && npm run dev");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
