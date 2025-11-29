# Shielded Bid Nexus

A confidential sealed-bid auction platform powered by Zama's Fully Homomorphic Encryption (FHE) technology.

## 🌟 Features

- **Privacy-Preserving Bids**: All bids are encrypted using FHE before being submitted on-chain
- **Zero-Knowledge Proofs**: Cryptographic proofs ensure bid validity without revealing amounts
- **Fair Auctions**: Bid amounts remain confidential until the auction ends
- **Web3 Integration**: Seamless wallet connection with MetaMask
- **Modern UI**: Beautiful, responsive interface built with React and shadcn/ui

## 🏗️ Architecture

### Smart Contract
- **Technology**: Solidity 0.8.24 with Zama fhEVM
- **Features**:
  - Encrypted bid storage using `euint64`
  - FHE-based highest bid tracking
  - ACL (Access Control List) management
  - Time-based auction mechanics

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **FHE SDK**: @zama-fhe/relayer-sdk@0.2.0
- **Web3**: ethers@6.13.0
- **UI**: shadcn/ui components

## 📋 Prerequisites

- Node.js 18+ and npm
- MetaMask browser extension
- Sepolia testnet ETH (get from [Sepolia faucet](https://sepoliafaucet.com/))

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Install frontend dependencies
npm install

# Install contract dependencies
cd contracts
npm install
cd ..
```

### 2. Configure Environment

```bash
# Frontend configuration
cp .env.example .env

# Contract configuration
cp contracts/.env.example contracts/.env
# Edit contracts/.env and add your PRIVATE_KEY
```

### 3. Deploy Contract

```bash
cd contracts

# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Copy the deployed contract address
# Update root .env file with VITE_CONTRACT_ADDRESS
```

### 4. Run Frontend

```bash
# Return to root directory
cd ..

# Start development server
npm run dev
```

Visit `http://localhost:5173` to use the application.

## 📖 Usage Guide

### For Bidders

1. **Connect Wallet**
   - Click "Connect Wallet" button
   - Approve MetaMask connection
   - Ensure you're on Sepolia network

2. **Submit Encrypted Bid**
   - Enter your bid amount in ETH
   - Click "Submit Encrypted Bid"
   - Your bid will be:
     - Encrypted locally using FHE
     - Zero-knowledge proof generated
     - Submitted to smart contract
   - **Your bid remains private until auction ends**

3. **Monitor Auction**
   - View time remaining
   - See total number of bids
   - Check your participation status

### For Sellers

1. **Deploy Auction**
   - Use deployment script with desired duration
   - Share contract address with bidders

2. **End Auction**
   - Call `endAuction()` after bidding period ends
   - Winner and highest bid are revealed

## 🔧 Technical Details

### FHE Encryption Flow

```
User Input (plaintext)
  ↓ Local Encryption
Encrypted Handle + Proof
  ↓ Submit Transaction
Smart Contract Storage (encrypted)
  ↓ FHE Operations
Result (still encrypted)
  ↓ Optional Decryption (via Gateway)
Revealed Result
```

### Key Functions

**Smart Contract**:
- `bid(externalEuint64 encryptedAmount, bytes inputProof)` - Submit encrypted bid
- `endAuction()` - Close bidding and mark auction as ended
- `getHighestBid()` - View encrypted highest bid (after auction ends)
- `getMyBid()` - View your own encrypted bid

**Frontend**:
- `initializeFHE()` - Initialize FHE SDK with Sepolia config
- `encryptUint64()` - Encrypt bid amount locally
- `submitBid()` - Submit encrypted bid to contract
- `loadAuctionInfo()` - Fetch auction state from contract

## 🛠️ Development

### Project Structure

```
shielded-bid-nexus/
├── contracts/              # Smart contracts
│   ├── index.sol          # ShieldedAuction contract
│   ├── scripts/           # Deployment scripts
│   └── hardhat.config.js  # Hardhat configuration
├── src/
│   ├── components/        # React components
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Utility functions
│   │   ├── fhe.ts       # FHE SDK utilities
│   │   └── web3.ts      # Web3 utilities
│   └── pages/           # Page components
└── README.md
```

### Key Technologies

- **Zama fhEVM**: Fully Homomorphic Encryption on Ethereum
- **@zama-fhe/relayer-sdk**: Client-side FHE encryption
- **@fhevm/solidity**: Solidity library for FHE operations
- **Hardhat**: Smart contract development framework
- **ethers.js**: Ethereum library for Web3 interactions
- **Vite**: Fast frontend build tool
- **shadcn-ui**: High-quality React components
- **Tailwind CSS**: Utility-first CSS framework

## 📚 Resources

- [Zama FHE Documentation](https://docs.zama.ai/)
- [fhEVM Docs](https://docs.zama.ai/fhevm)
- [FHE Complete Guide](./FHE_COMPLETE_GUIDE_FULL_CN.md) - 包含 2025-11-12 重要更新
- [Optimization Notes](./OPTIMIZATION_NOTES.md) - 项目优化说明
- [Changelog](./CHANGELOG.md) - 更新日志

## ⚡ Recent Updates (2025-11-12)

**重要**：本项目已根据最新的 FHE 开发指南进行优化：

### 关键优化
- ✅ **SDK 路径更新**：使用 `/web` 替代 `/bundle`（适用于 Vite 项目）
- ✅ **Vite 配置优化**：修复 CommonJS 模块兼容性
- ✅ **改进的初始化**：避免重复 WASM 加载
- ✅ **类型安全**：更新为 `FhevmInstance` 类型

详见 [OPTIMIZATION_NOTES.md](./OPTIMIZATION_NOTES.md) 了解完整优化内容。

## 🔐 Security Considerations

- **Never commit private keys** - Use `.env` files and keep them secret
- **Test on testnet first** - Always test thoroughly on Sepolia before mainnet
- **Audit contracts** - Have contracts audited before production use
- **User education** - Ensure users understand FHE and privacy implications

## 🐛 Troubleshooting

### Common Issues

1. **"MetaMask not installed"**
   - Install MetaMask browser extension
   - Reload the page

2. **"Wrong network"**
   - Switch to Sepolia testnet in MetaMask
   - Or click "Switch Network" in the app

3. **"Insufficient funds"**
   - Get Sepolia ETH from faucet
   - Ensure you have enough for gas + bid amount

4. **"FHE initialization failed"**
   - Check internet connection
   - Clear browser cache
   - Try refreshing the page

5. **Contract deployment fails**
   - Verify PRIVATE_KEY in contracts/.env
   - Check Sepolia RPC endpoint
   - Ensure sufficient ETH for deployment

## 📄 License

MIT License

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

Built with ❤️ using Zama FHE Technology
