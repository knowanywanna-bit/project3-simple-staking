# Simple Staking Pool Smart Contract

A comprehensive staking pool smart contract built with Clarity for the Stacks blockchain. Users can stake STX tokens to earn fixed rewards with a 10% APY.

## 🚀 Features

### Core Functionality
- **Stake STX**: Deposit STX tokens to start earning rewards
- **Unstake STX**: Withdraw staked tokens after lock period
- **Claim Rewards**: Collect accumulated rewards anytime
- **Emergency Unstake**: Immediate withdrawal with 10% penalty

### Advanced Features
- **Fixed Reward Rate**: 10% APY (adjustable by admin)
- **Lock Period**: 24-hour minimum staking period
- **Pool Statistics**: Comprehensive pool metrics
- **User Information**: Detailed staking history and stats
- **Admin Controls**: Contract management and configuration

## 📋 Requirements

- **Minimum Stake**: 1 STX (1,000,000 microSTX)
- **Lock Period**: 144 blocks (~24 hours)
- **Reward Rate**: 10% APY (default)
- **Emergency Penalty**: 10% of staked amount

## 🛠️ Installation

1. **Clone and setup**:
```bash
cd project3_simple_staking/staking-pool
npm install
```

2. **Install Clarinet** (if not already installed):
```bash
curl -L https://github.com/hirosystems/clarinet/releases/download/v1.0.0/clarinet-linux-x64.tar.gz | tar xz
sudo mv clarinet /usr/local/bin/
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
# Run all tests
npm test

# Check contract syntax
npm run check

# Interactive console
npm run console
```

### Test Coverage
- ✅ Basic staking functionality
- ✅ Reward calculation and claiming
- ✅ Lock period enforcement
- ✅ Emergency unstake with penalty
- ✅ Pool statistics tracking
- ✅ User information retrieval
- ✅ Admin function access control
- ✅ Error handling and edge cases

## 🚀 Deployment

### Environment Setup
Create a `.env` file:
```bash
PRIVATE_KEY=your_private_key_here
NETWORK=testnet  # or mainnet
```

### Deploy to Testnet
```bash
npm run deploy:testnet
```

### Deploy to Mainnet
```bash
npm run deploy:mainnet
```

Deployment information will be saved to `deployments.json`.

## 🔧 Contract Interaction

### Using the CLI Tool

Set environment variables:
```bash
export PRIVATE_KEY="your_private_key"
export CONTRACT_ADDRESS="ST1234...ABC.staking-pool"
export NETWORK="testnet"
```

### Available Commands

#### Read Operations
```bash
# Check staked balance
npm run interact balance [address]

# Check available rewards
npm run interact rewards [address]

# Get user information
npm run interact info [address]

# Get pool statistics
npm run interact stats
```

#### Write Operations
```bash
# Stake STX (amount in microSTX)
npm run interact stake 5000000  # Stake 5 STX

# Unstake STX (amount in microSTX)
npm run interact unstake 2000000  # Unstake 2 STX

# Claim accumulated rewards
npm run interact claim

# Emergency unstake (with penalty)
npm run interact emergency
```

## 📊 Contract Functions

### Public Functions

| Function | Description | Parameters |
|----------|-------------|------------|
| `stake` | Stake STX tokens | `amount: uint` |
| `unstake` | Unstake tokens after lock period | `amount: uint` |
| `claim-rewards` | Claim accumulated rewards | None |
| `emergency-unstake` | Immediate unstake with penalty | None |

### Read-Only Functions

| Function | Description | Parameters |
|----------|-------------|------------|
| `get-staked-balance` | Get user's staked amount | `user: principal` |
| `get-available-rewards` | Get claimable rewards | `user: principal` |
| `get-user-info` | Get comprehensive user data | `user: principal` |
| `get-pool-stats` | Get pool statistics | None |
| `get-staking-history` | Get user's staking timeline | `user: principal` |

### Admin Functions

| Function | Description | Parameters |
|----------|-------------|------------|
| `toggle-contract-status` | Enable/disable contract | None |
| `update-reward-rate` | Change reward rate | `new-rate: uint` |
| `fund-contract` | Add STX for rewards | `amount: uint` |
| `emergency-withdraw` | Admin emergency withdrawal | `amount: uint` |

## 🔒 Security Features

- **Access Control**: Admin-only functions protected
- **Input Validation**: Comprehensive parameter checking
- **Lock Period**: Prevents immediate unstaking
- **Emergency Functions**: Safety mechanisms included
- **Reward Protection**: Secure reward distribution

## 📈 Pool Statistics

The contract tracks comprehensive statistics:

```javascript
{
  "total-staked": 50000000,        // Total STX staked (microSTX)
  "total-rewards-distributed": 1000000,  // Total rewards paid out
  "contract-balance": 55000000,    // Current contract balance
  "reward-rate": 10,               // Current APY percentage
  "minimum-stake": 1000000,        // Minimum stake requirement
  "lock-period": 144,              // Lock period in blocks
  "contract-active": true          // Contract status
}
```

## 👤 User Information

Detailed user data available:

```javascript
{
  "staked-amount": 5000000,        // Current staked amount
  "stake-block": 12345,            // Block when first staked
  "blocks-staked": 200,            // Total blocks staked
  "available-rewards": 50000,      // Claimable rewards
  "total-rewards-claimed": 100000, // Total rewards claimed
  "can-unstake": true              // Whether lock period passed
}
```

## ⚠️ Important Notes

1. **Lock Period**: Staked tokens are locked for 24 hours (144 blocks)
2. **Emergency Unstake**: Available immediately but incurs 10% penalty
3. **Reward Calculation**: Based on time staked and current reward rate
4. **Admin Functions**: Only contract deployer can access admin functions
5. **Contract Funding**: Admin must fund contract for reward distribution

## 🔮 Future Enhancements

- Multi-token staking support
- Variable reward rates based on staking duration
- Compound staking (auto-reinvestment)
- Governance token integration
- Advanced analytics dashboard

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📞 Support

For questions or issues:
- Create an issue in the repository
- Check the test files for usage examples
- Review the contract source code for implementation details
