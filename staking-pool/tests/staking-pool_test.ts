import {
  Clarinet,
  Tx,
  Chain,
  Account,
  types
} from 'https://deno.land/x/clarinet@v1.0.0/index.ts';
import { assertEquals } from 'https://deno.land/std@0.90.0/testing/asserts.ts';

Clarinet.test({
  name: "Test basic staking functionality",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const deployer = accounts.get('deployer')!;
    const user1 = accounts.get('wallet_1')!;
    
    // Test minimum stake requirement
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(500000)], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(102)); // ERR_INVALID_AMOUNT
    
    // Test successful stake
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(1000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(1000000));
    
    // Verify staked balance
    let balance = chain.callReadOnlyFn(
      'staking-pool',
      'get-staked-balance',
      [types.principal(user1.address)],
      user1.address
    );
    
    balance.result.expectUint(1000000);
  }
});

Clarinet.test({
  name: "Test reward calculation and claiming",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    
    // Stake tokens
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(10000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(10000000));
    
    // Mine some blocks to accumulate rewards
    chain.mineEmptyBlockUntil(150); // Mine 150 blocks
    
    // Check available rewards
    let rewards = chain.callReadOnlyFn(
      'staking-pool',
      'get-available-rewards',
      [types.principal(user1.address)],
      user1.address
    );
    
    // Should have some rewards after 150 blocks
    const rewardAmount = rewards.result.expectUint();
    assertEquals(rewardAmount > 0, true);
    
    // Claim rewards
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'claim-rewards', [], user1.address)
    ]);
    
    block.receipts[0].result.expectOk();
  }
});

Clarinet.test({
  name: "Test unstaking with lock period",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    
    // Stake tokens
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(5000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(5000000));
    
    // Try to unstake immediately (should fail due to lock period)
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'unstake', [types.uint(5000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(103)); // ERR_LOCK_PERIOD_NOT_MET
    
    // Mine blocks to pass lock period
    chain.mineEmptyBlockUntil(145); // 144 blocks + 1
    
    // Now unstaking should work
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'unstake', [types.uint(5000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(5000000));
    
    // Verify balance is now zero
    let balance = chain.callReadOnlyFn(
      'staking-pool',
      'get-staked-balance',
      [types.principal(user1.address)],
      user1.address
    );
    
    balance.result.expectUint(0);
  }
});

Clarinet.test({
  name: "Test emergency unstake with penalty",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    
    // Stake tokens
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(10000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(10000000));
    
    // Emergency unstake immediately
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'emergency-unstake', [], user1.address)
    ]);
    
    // Should receive 90% of staked amount (10% penalty)
    block.receipts[0].result.expectOk(types.uint(9000000));
    
    // Verify balance is now zero
    let balance = chain.callReadOnlyFn(
      'staking-pool',
      'get-staked-balance',
      [types.principal(user1.address)],
      user1.address
    );
    
    balance.result.expectUint(0);
  }
});

Clarinet.test({
  name: "Test pool statistics",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    const user2 = accounts.get('wallet_2')!;
    
    // Multiple users stake
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(5000000)], user1.address),
      Tx.contractCall('staking-pool', 'stake', [types.uint(3000000)], user2.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(5000000));
    block.receipts[1].result.expectOk(types.uint(3000000));
    
    // Check pool stats
    let stats = chain.callReadOnlyFn(
      'staking-pool',
      'get-pool-stats',
      [],
      user1.address
    );
    
    const poolStats = stats.result.expectTuple();
    assertEquals(poolStats['total-staked'], types.uint(8000000));
    assertEquals(poolStats['reward-rate'], types.uint(10));
    assertEquals(poolStats['minimum-stake'], types.uint(1000000));
    assertEquals(poolStats['lock-period'], types.uint(144));
    assertEquals(poolStats['contract-active'], types.bool(true));
  }
});

Clarinet.test({
  name: "Test user info retrieval",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    
    // Stake tokens
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(7000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(7000000));
    
    // Mine some blocks
    chain.mineEmptyBlockUntil(50);
    
    // Get user info
    let userInfo = chain.callReadOnlyFn(
      'staking-pool',
      'get-user-info',
      [types.principal(user1.address)],
      user1.address
    );
    
    const info = userInfo.result.expectSome().expectTuple();
    assertEquals(info['staked-amount'], types.uint(7000000));
    assertEquals(info['can-unstake'], types.bool(false)); // Still in lock period
    
    // Mine more blocks to pass lock period
    chain.mineEmptyBlockUntil(145);
    
    userInfo = chain.callReadOnlyFn(
      'staking-pool',
      'get-user-info',
      [types.principal(user1.address)],
      user1.address
    );
    
    const updatedInfo = userInfo.result.expectSome().expectTuple();
    assertEquals(updatedInfo['can-unstake'], types.bool(true)); // Now can unstake
  }
});

Clarinet.test({
  name: "Test admin functions",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const deployer = accounts.get('deployer')!;
    const user1 = accounts.get('wallet_1')!;
    
    // Test contract status toggle (admin only)
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'toggle-contract-status', [], deployer.address)
    ]);
    
    block.receipts[0].result.expectOk(types.bool(false)); // Contract now inactive
    
    // Try to stake when contract is inactive (should fail)
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'stake', [types.uint(1000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(100)); // ERR_NOT_AUTHORIZED
    
    // Reactivate contract
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'toggle-contract-status', [], deployer.address)
    ]);
    
    block.receipts[0].result.expectOk(types.bool(true)); // Contract active again
    
    // Test reward rate update
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'update-reward-rate', [types.uint(15)], deployer.address)
    ]);
    
    block.receipts[0].result.expectOk(types.uint(15));
    
    // Verify new rate
    let rate = chain.callReadOnlyFn(
      'staking-pool',
      'get-current-reward-rate',
      [],
      deployer.address
    );
    
    rate.result.expectUint(15);
  }
});

Clarinet.test({
  name: "Test unauthorized access",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    
    // Try admin functions as non-admin (should fail)
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'toggle-contract-status', [], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(100)); // ERR_NOT_AUTHORIZED
    
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'update-reward-rate', [types.uint(20)], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(100)); // ERR_NOT_AUTHORIZED
  }
});

Clarinet.test({
  name: "Test edge cases and error handling",
  async fn(chain: Chain, accounts: Map<string, Account>) {
    const user1 = accounts.get('wallet_1')!;
    
    // Test claiming rewards without staking
    let block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'claim-rewards', [], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(104)); // ERR_NO_STAKE_FOUND
    
    // Test unstaking without staking
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'unstake', [types.uint(1000000)], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(104)); // ERR_NO_STAKE_FOUND
    
    // Test emergency unstake without staking
    block = chain.mineBlock([
      Tx.contractCall('staking-pool', 'emergency-unstake', [], user1.address)
    ]);
    
    block.receipts[0].result.expectErr(types.uint(104)); // ERR_NO_STAKE_FOUND
  }
});
