import { StacksMainnet, StacksTestnet } from '@stacks/network';
import {
    AnchorMode,
    PostConditionMode,
    TransactionVersion,
    broadcastTransaction,
    createStacksPrivateKey,
    estimateContractDeploy,
    getAddressFromPrivateKey,
    makeContractDeploy,
} from '@stacks/transactions';
import * as fs from 'fs';
import * as path from 'path';

// Configuration
const NETWORK = process.env.NETWORK || 'testnet';
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const WALLET_ADDRESS = process.env.WALLET_ADDRESS;

if (!PRIVATE_KEY) {
  console.error('Please set PRIVATE_KEY environment variable (mnemonic or hex key)');
  process.exit(1);
}

async function deployContract() {
  try {
    // Setup network
    const network = NETWORK === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
    
    // Setup keys
    const privateKey = createStacksPrivateKey(PRIVATE_KEY);
    const senderAddress = getAddressFromPrivateKey(privateKey.data, TransactionVersion.Testnet);
    
    console.log(`Deploying from address: ${senderAddress}`);
    console.log(`Network: ${NETWORK}`);
    
    // Read contract source
    const contractPath = path.join(__dirname, '../contracts/staking-pool.clar');
    const contractSource = fs.readFileSync(contractPath, 'utf8');
    
    // Estimate transaction fee
    const estimateResult = await estimateContractDeploy({
      contractName: 'staking-pool',
      codeBody: contractSource,
      senderKey: privateKey.data,
      network,
      anchorMode: AnchorMode.Any,
    });
    
    console.log(`Estimated fee: ${estimateResult.fee} microSTX`);
    
    // Create deployment transaction
    const transaction = await makeContractDeploy({
      contractName: 'staking-pool',
      codeBody: contractSource,
      senderKey: privateKey.data,
      network,
      anchorMode: AnchorMode.Any,
      postConditionMode: PostConditionMode.Allow,
      fee: estimateResult.fee,
    });
    
    console.log('Broadcasting transaction...');
    
    // Broadcast transaction
    const broadcastResult = await broadcastTransaction(transaction, network);
    
    if (broadcastResult.error) {
      console.error('Deployment failed:', broadcastResult.error);
      console.error('Reason:', broadcastResult.reason);
      process.exit(1);
    }
    
    console.log('✅ Contract deployed successfully!');
    console.log(`Transaction ID: ${broadcastResult.txid}`);
    console.log(`Contract Address: ${senderAddress}.staking-pool`);
    
    // Save deployment info
    const deploymentInfo = {
      network: NETWORK,
      contractAddress: `${senderAddress}.staking-pool`,
      transactionId: broadcastResult.txid,
      deployedAt: new Date().toISOString(),
      senderAddress,
    };
    
    const deploymentPath = path.join(__dirname, '../deployments.json');
    let deployments = {};
    
    if (fs.existsSync(deploymentPath)) {
      deployments = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
    }
    
    deployments[NETWORK] = deploymentInfo;
    fs.writeFileSync(deploymentPath, JSON.stringify(deployments, null, 2));
    
    console.log(`Deployment info saved to ${deploymentPath}`);
    
    // Wait for confirmation
    console.log('Waiting for transaction confirmation...');
    await waitForConfirmation(broadcastResult.txid, network);
    
  } catch (error) {
    console.error('Deployment error:', error);
    process.exit(1);
  }
}

async function waitForConfirmation(txid: string, network: any) {
  const maxAttempts = 30;
  let attempts = 0;
  
  while (attempts < maxAttempts) {
    try {
      const response = await fetch(`${network.coreApiUrl}/extended/v1/tx/${txid}`);
      const txData = await response.json();
      
      if (txData.tx_status === 'success') {
        console.log('✅ Transaction confirmed successfully!');
        return;
      } else if (txData.tx_status === 'abort_by_response' || txData.tx_status === 'abort_by_post_condition') {
        console.error('❌ Transaction failed:', txData.tx_result);
        process.exit(1);
      }
      
      console.log(`Attempt ${attempts + 1}/${maxAttempts}: Transaction status: ${txData.tx_status}`);
      
    } catch (error) {
      console.log(`Attempt ${attempts + 1}/${maxAttempts}: Checking transaction status...`);
    }
    
    attempts++;
    await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
  }
  
  console.log('⚠️  Transaction confirmation timeout. Please check manually.');
}

// Run deployment
deployContract();
