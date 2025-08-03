import {
  makeContractCall,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  createStacksPrivateKey,
  getAddressFromPrivateKey,
  TransactionVersion,
  uintCV,
  principalCV,
  callReadOnlyFunction,
  cvToJSON,
} from '@stacks/transactions';
import { StacksTestnet, StacksMainnet } from '@stacks/network';
import * as fs from 'fs';
import * as path from 'path';

// Configuration
const NETWORK = process.env.NETWORK || 'testnet';
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

if (!PRIVATE_KEY) {
  console.error('Please set PRIVATE_KEY environment variable');
  process.exit(1);
}

if (!CONTRACT_ADDRESS) {
  console.error('Please set CONTRACT_ADDRESS environment variable');
  process.exit(1);
}

class StakingPoolInteractor {
  private network: any;
  private privateKey: any;
  private senderAddress: string;
  private contractAddress: string;

  constructor() {
    this.network = NETWORK === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
    this.privateKey = createStacksPrivateKey(PRIVATE_KEY);
    this.senderAddress = getAddressFromPrivateKey(this.privateKey.data, TransactionVersion.Testnet);
    this.contractAddress = CONTRACT_ADDRESS;
  }

  // Read-only functions
  async getStakedBalance(userAddress: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'get-staked-balance',
        functionArgs: [principalCV(userAddress)],
        network: this.network,
        senderAddress: this.senderAddress,
      });

      return cvToJSON(result).value;
    } catch (error) {
      console.error('Error getting staked balance:', error);
      return null;
    }
  }

  async getAvailableRewards(userAddress: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'get-available-rewards',
        functionArgs: [principalCV(userAddress)],
        network: this.network,
        senderAddress: this.senderAddress,
      });

      return cvToJSON(result).value;
    } catch (error) {
      console.error('Error getting available rewards:', error);
      return null;
    }
  }

  async getUserInfo(userAddress: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'get-user-info',
        functionArgs: [principalCV(userAddress)],
        network: this.network,
        senderAddress: this.senderAddress,
      });

      return cvToJSON(result);
    } catch (error) {
      console.error('Error getting user info:', error);
      return null;
    }
  }

  async getPoolStats() {
    try {
      const result = await callReadOnlyFunction({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'get-pool-stats',
        functionArgs: [],
        network: this.network,
        senderAddress: this.senderAddress,
      });

      return cvToJSON(result);
    } catch (error) {
      console.error('Error getting pool stats:', error);
      return null;
    }
  }

  // Write functions
  async stake(amount: number) {
    try {
      const transaction = await makeContractCall({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'stake',
        functionArgs: [uintCV(amount)],
        senderKey: this.privateKey.data,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      });

      const broadcastResult = await broadcastTransaction(transaction, this.network);
      
      if (broadcastResult.error) {
        console.error('Stake transaction failed:', broadcastResult.error);
        return null;
      }

      console.log(`Stake transaction broadcasted: ${broadcastResult.txid}`);
      return broadcastResult.txid;
    } catch (error) {
      console.error('Error staking:', error);
      return null;
    }
  }

  async unstake(amount: number) {
    try {
      const transaction = await makeContractCall({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'unstake',
        functionArgs: [uintCV(amount)],
        senderKey: this.privateKey.data,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      });

      const broadcastResult = await broadcastTransaction(transaction, this.network);
      
      if (broadcastResult.error) {
        console.error('Unstake transaction failed:', broadcastResult.error);
        return null;
      }

      console.log(`Unstake transaction broadcasted: ${broadcastResult.txid}`);
      return broadcastResult.txid;
    } catch (error) {
      console.error('Error unstaking:', error);
      return null;
    }
  }

  async claimRewards() {
    try {
      const transaction = await makeContractCall({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'claim-rewards',
        functionArgs: [],
        senderKey: this.privateKey.data,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      });

      const broadcastResult = await broadcastTransaction(transaction, this.network);
      
      if (broadcastResult.error) {
        console.error('Claim rewards transaction failed:', broadcastResult.error);
        return null;
      }

      console.log(`Claim rewards transaction broadcasted: ${broadcastResult.txid}`);
      return broadcastResult.txid;
    } catch (error) {
      console.error('Error claiming rewards:', error);
      return null;
    }
  }

  async emergencyUnstake() {
    try {
      const transaction = await makeContractCall({
        contractAddress: this.contractAddress.split('.')[0],
        contractName: this.contractAddress.split('.')[1],
        functionName: 'emergency-unstake',
        functionArgs: [],
        senderKey: this.privateKey.data,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      });

      const broadcastResult = await broadcastTransaction(transaction, this.network);
      
      if (broadcastResult.error) {
        console.error('Emergency unstake transaction failed:', broadcastResult.error);
        return null;
      }

      console.log(`Emergency unstake transaction broadcasted: ${broadcastResult.txid}`);
      return broadcastResult.txid;
    } catch (error) {
      console.error('Error with emergency unstake:', error);
      return null;
    }
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  const interactor = new StakingPoolInteractor();
  
  switch (command) {
    case 'balance':
      const userAddress = args[1] || interactor.senderAddress;
      const balance = await interactor.getStakedBalance(userAddress);
      console.log(`Staked balance for ${userAddress}: ${balance} microSTX`);
      break;
      
    case 'rewards':
      const rewardUser = args[1] || interactor.senderAddress;
      const rewards = await interactor.getAvailableRewards(rewardUser);
      console.log(`Available rewards for ${rewardUser}: ${rewards} microSTX`);
      break;
      
    case 'info':
      const infoUser = args[1] || interactor.senderAddress;
      const info = await interactor.getUserInfo(infoUser);
      console.log(`User info for ${infoUser}:`, JSON.stringify(info, null, 2));
      break;
      
    case 'stats':
      const stats = await interactor.getPoolStats();
      console.log('Pool statistics:', JSON.stringify(stats, null, 2));
      break;
      
    case 'stake':
      const stakeAmount = parseInt(args[1]);
      if (!stakeAmount) {
        console.error('Please provide stake amount in microSTX');
        break;
      }
      await interactor.stake(stakeAmount);
      break;
      
    case 'unstake':
      const unstakeAmount = parseInt(args[1]);
      if (!unstakeAmount) {
        console.error('Please provide unstake amount in microSTX');
        break;
      }
      await interactor.unstake(unstakeAmount);
      break;
      
    case 'claim':
      await interactor.claimRewards();
      break;
      
    case 'emergency':
      await interactor.emergencyUnstake();
      break;
      
    default:
      console.log(`
Usage: node interact.js <command> [args]

Commands:
  balance [address]     - Get staked balance
  rewards [address]     - Get available rewards
  info [address]        - Get user info
  stats                 - Get pool statistics
  stake <amount>        - Stake STX (amount in microSTX)
  unstake <amount>      - Unstake STX (amount in microSTX)
  claim                 - Claim rewards
  emergency             - Emergency unstake (with penalty)

Environment variables:
  NETWORK              - 'testnet' or 'mainnet' (default: testnet)
  PRIVATE_KEY          - Your private key
  CONTRACT_ADDRESS     - Contract address (e.g., ST1234...ABC.staking-pool)
      `);
  }
}

main().catch(console.error);
