/**
 * Deployment script for ShieldedAuction contract
 *
 * Usage:
 *   npx hardhat run scripts/deploy.js --network sepolia
 */

const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting ShieldedAuction deployment...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);

  // Check balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deployment parameters
  const BIDDING_TIME = 365 * 24 * 3600; // 1 year in seconds
  console.log("⚙️  Configuration:");
  console.log("   - Bidding time:", BIDDING_TIME, "seconds (", BIDDING_TIME / 86400, "days )");
  console.log();

  // Deploy contract
  console.log("📤 Deploying ShieldedAuction contract...");
  const ShieldedAuction = await hre.ethers.getContractFactory("ShieldedAuction");
  const auction = await ShieldedAuction.deploy(BIDDING_TIME);

  await auction.waitForDeployment();

  const contractAddress = await auction.getAddress();
  console.log("✅ ShieldedAuction deployed to:", contractAddress);
  console.log();

  // Get auction info
  const seller = await auction.seller();
  const biddingEnd = await auction.biddingEnd();
  const endTime = new Date(Number(biddingEnd) * 1000);

  console.log("📋 Auction Details:");
  console.log("   - Seller:", seller);
  console.log("   - Bidding ends at:", endTime.toLocaleString());
  console.log();

  // Save deployment info
  console.log("💾 Deployment Summary:");
  console.log("─".repeat(60));
  console.log("Contract Address:", contractAddress);
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);
  console.log("Block:", await hre.ethers.provider.getBlockNumber());
  console.log("─".repeat(60));
  console.log();

  console.log("📝 Next steps:");
  console.log("1. Update .env file:");
  console.log(`   VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log();
  console.log("2. Verify contract (optional):");
  console.log(`   npx hardhat verify --network sepolia ${contractAddress} ${BIDDING_TIME}`);
  console.log();
  console.log("✨ Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
