# 🏦 Simple Staking Pool (Beginner)

A basic staking pool contract implementation on Stacks blockchain with React frontend for hackathon MVP.

## 📋 Project Overview

This project implements a simple staking pool where users can:
- Stake STX tokens to earn fixed rewards
- Unstake their tokens at any time
- View their staking balance and rewards
- See pool statistics

## 🎯 Staking Mechanics

**Reward System:**
- **Reward Rate:** 1 token per day per 100 tokens staked
- **Calculation:** Simple time-based rewards
- **Minimum Stake:** 1 STX
- **Lock Period:** None (can unstake anytime)

## 🏗️ Project Structure

```
project3_simple_staking/
├── staking-pool/                 # Clarinet project
│   ├── contracts/
│   │   └── staking-pool.clar     # Main staking contract
│   ├── tests/
│   │   └── staking-pool.test.ts  # Contract tests
│   ├── Clarinet.toml             # Clarinet configuration
│   └── package.json              # Test dependencies
├── frontend/                     # React frontend
│   ├── src/
│   │   ├── App.jsx               # Main React app
│   │   ├── App.css               # Styling
│   │   └── main.jsx              # React entry point
│   ├── package.json              # Frontend dependencies
│   └── vite.config.js            # Vite configuration
└── README.md                     # This file
```

## 🚀 Getting Started

### Prerequisites
- [Clarinet](https://docs.hiro.so/clarinet) installed
- [Node.js](https://nodejs.org/) (v16 or higher)
- [Hiro Wallet](https://wallet.hiro.so/) browser extension

### Step 1: Test the Smart Contract
```bash
cd project3_simple_staking/staking-pool
npm install
npm test
```

### Step 2: Start the Frontend
```bash
cd ../frontend
npm install
npm run dev
```

### Step 3: Connect Your Wallet
1. Install Hiro Wallet browser extension
2. Switch to testnet mode
3. Visit http://localhost:5173
4. Click "Connect Hiro Wallet"

## 📋 Smart Contract Functions

### Public Functions

#### `stake (amount uint)`
- Stakes STX tokens to the pool
- Updates user's staking position
- Records staking timestamp for reward calculation

#### `unstake (amount uint)`
- Withdraws staked STX tokens
- Validates user has sufficient staked amount
- Updates pool totals

#### `claim-rewards ()`
- Claims accumulated rewards for the user
- Updates last claim timestamp
- Transfers rewards to user

### Read-Only Functions

#### `get-user-stake (user principal)`
- Returns the amount of STX staked by a user

#### `get-pending-rewards (user principal)`
- Calculates pending rewards for a user
- Based on time elapsed since last claim

#### `get-total-staked ()`
- Returns total STX staked in the pool

#### `get-pool-info ()`
- Returns pool configuration and statistics

## 🧪 Testing

The project includes comprehensive tests for:
- Basic contract functionality
- Staking and unstaking operations
- Reward calculations
- Pool statistics

Run tests with:
```bash
cd staking-pool
npm test
```

## 🎨 Frontend Features

- **Wallet Connection:** Connect/disconnect Hiro Wallet
- **Staking Interface:** Simple form to stake STX
- **Statistics Dashboard:** View staking stats and pool info
- **Responsive Design:** Works on desktop and mobile
- **Real-time Updates:** Shows current staking position

## 🔧 Configuration

### Smart Contract Constants
- `reward-rate`: 1 token per day per 100 staked
- `blocks-per-day`: 144 (approximate)
- `reward-base`: 100 (base amount for calculation)

### Frontend Configuration
- Network: Stacks Testnet
- Contract: `staking-pool`
- Wallet: Hiro Wallet integration

## 📦 Deployment

### Smart Contract Deployment
```bash
cd staking-pool
clarinet deploy --testnet
```

### Frontend Deployment
```bash
cd frontend
npm run build
# Deploy dist/ folder to your hosting service
```

## 🎯 Demo Script (3 minutes)

1. **Connect Wallet** (30s)
   - Show wallet connection
   - Display STX balance

2. **Stake Tokens** (60s)
   - Enter stake amount
   - Confirm transaction
   - Show updated staking position

3. **View Statistics** (60s)
   - Display pool statistics
   - Show user's staking info
   - Explain reward calculation

4. **Future Features** (30s)
   - Unstaking process
   - Reward claiming
   - Pool expansion

## 💡 Future Enhancements

- **Real Contract Integration:** Connect frontend to deployed contract
- **Unstaking Interface:** Add unstake functionality to frontend
- **Reward Claiming:** Implement reward claim interface
- **Advanced Statistics:** More detailed pool analytics
- **Multiple Pools:** Support for different staking pools

## 🚨 Hackathon Simplifications

- Frontend shows mock data (contract integration needed)
- Fixed reward rate (no dynamic APY)
- Basic error handling
- Simplified UI design
- Manual refresh for updates

## 🔗 Resources

- [Stacks Documentation](https://docs.stacks.co/)
- [Clarinet Documentation](https://docs.hiro.so/clarinet)
- [Stacks.js Documentation](https://docs.hiro.so/stacks.js)
- [Hiro Wallet](https://wallet.hiro.so/)

## 📄 License

This project is created for hackathon purposes and is open source.
