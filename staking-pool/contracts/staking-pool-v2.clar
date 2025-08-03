;; Simple Staking Pool Smart Contract
;; Allows users to stake STX tokens and earn fixed rewards

;; Constants
(define-constant CONTRACT_OWNER tx-sender)
(define-constant ERR_NOT_AUTHORIZED (err u100))
(define-constant ERR_INSUFFICIENT_BALANCE (err u101))
(define-constant ERR_INVALID_AMOUNT (err u102))
(define-constant ERR_LOCK_PERIOD_NOT_MET (err u103))
(define-constant ERR_NO_STAKE_FOUND (err u104))
(define-constant ERR_INSUFFICIENT_REWARDS (err u105))

;; Staking configuration
(define-constant MINIMUM_STAKE u1000000) ;; 1 STX in microSTX
(define-constant LOCK_PERIOD u144) ;; 24 hours in blocks (assuming 10 min blocks)
(define-constant REWARD_RATE u10) ;; 10% APY
(define-constant BLOCKS_PER_YEAR u52560) ;; Approximate blocks per year

;; Data Variables
(define-data-var total-staked uint u0)
(define-data-var total-rewards-distributed uint u0)
(define-data-var contract-active bool true)

;; Data Maps
(define-map user-stakes
  { user: principal }
  {
    amount: uint,
    stake-block: uint,
    last-reward-block: uint,
    total-rewards-claimed: uint
  }
)

(define-map pool-stats
  { key: (string-ascii 20) }
  { value: uint }
)

;; Private Functions

;; Calculate rewards for a user based on time staked
(define-private (calculate-rewards (user principal))
  (match (map-get? user-stakes { user: user })
    stake-info
    (let
      (
        (blocks-staked (- block-height (get last-reward-block stake-info)))
        (staked-amount (get amount stake-info))
        (current-rate (var-get current-reward-rate))
        (reward-per-block (/ (* staked-amount current-rate) (* u100 BLOCKS_PER_YEAR)))
        (total-reward (* reward-per-block blocks-staked))
      )
      total-reward
    )
    u0
  )
)

;; Update user's last reward block
(define-private (update-last-reward-block (user principal))
  (match (map-get? user-stakes { user: user })
    stake-info
    (map-set user-stakes
      { user: user }
      (merge stake-info { last-reward-block: block-height })
    )
    false
  )
)

;; Public Functions

;; Stake STX tokens
(define-public (stake (amount uint))
  (let
    (
      (user tx-sender)
      (current-stake (default-to
        { amount: u0, stake-block: u0, last-reward-block: u0, total-rewards-claimed: u0 }
        (map-get? user-stakes { user: user })
      ))
    )
    (asserts! (var-get contract-active) ERR_NOT_AUTHORIZED)
    (asserts! (>= amount MINIMUM_STAKE) ERR_INVALID_AMOUNT)
    
    ;; Transfer STX from user to contract
    (try! (stx-transfer? amount user (as-contract tx-sender)))
    
    ;; Update user stake
    (map-set user-stakes
      { user: user }
      {
        amount: (+ (get amount current-stake) amount),
        stake-block: (if (is-eq (get amount current-stake) u0) block-height (get stake-block current-stake)),
        last-reward-block: block-height,
        total-rewards-claimed: (get total-rewards-claimed current-stake)
      }
    )
    
    ;; Update total staked
    (var-set total-staked (+ (var-get total-staked) amount))
    
    (ok amount)
  )
)

;; Unstake STX tokens
(define-public (unstake (amount uint))
  (let
    (
      (user tx-sender)
      (stake-info (unwrap! (map-get? user-stakes { user: user }) ERR_NO_STAKE_FOUND))
      (staked-amount (get amount stake-info))
      (stake-block (get stake-block stake-info))
    )
    (asserts! (var-get contract-active) ERR_NOT_AUTHORIZED)
    (asserts! (> amount u0) ERR_INVALID_AMOUNT)
    (asserts! (>= staked-amount amount) ERR_INSUFFICIENT_BALANCE)
    (asserts! (>= (- block-height stake-block) LOCK_PERIOD) ERR_LOCK_PERIOD_NOT_MET)
    
    ;; Transfer STX from contract to user
    (try! (as-contract (stx-transfer? amount tx-sender user)))
    
    ;; Update user stake
    (if (is-eq staked-amount amount)
      ;; Remove stake completely
      (map-delete user-stakes { user: user })
      ;; Update stake amount
      (map-set user-stakes
        { user: user }
        (merge stake-info { amount: (- staked-amount amount) })
      )
    )
    
    ;; Update total staked
    (var-set total-staked (- (var-get total-staked) amount))
    
    (ok amount)
  )
)

;; Claim accumulated rewards
(define-public (claim-rewards)
  (let
    (
      (user tx-sender)
      (stake-info (unwrap! (map-get? user-stakes { user: user }) ERR_NO_STAKE_FOUND))
      (rewards (calculate-rewards user))
    )
    (asserts! (var-get contract-active) ERR_NOT_AUTHORIZED)
    (asserts! (> rewards u0) ERR_INSUFFICIENT_REWARDS)
    
    ;; Transfer rewards from contract to user
    (try! (as-contract (stx-transfer? rewards tx-sender user)))
    
    ;; Update user's reward tracking
    (map-set user-stakes
      { user: user }
      (merge stake-info
        {
          last-reward-block: block-height,
          total-rewards-claimed: (+ (get total-rewards-claimed stake-info) rewards)
        }
      )
    )
    
    ;; Update total rewards distributed
    (var-set total-rewards-distributed (+ (var-get total-rewards-distributed) rewards))
    
    (ok rewards)
  )
)

;; Emergency unstake (with penalty)
(define-public (emergency-unstake)
  (let
    (
      (user tx-sender)
      (stake-info (unwrap! (map-get? user-stakes { user: user }) ERR_NO_STAKE_FOUND))
      (staked-amount (get amount stake-info))
      (penalty (/ staked-amount u10)) ;; 10% penalty
      (withdrawal-amount (- staked-amount penalty))
    )
    (asserts! (var-get contract-active) ERR_NOT_AUTHORIZED)
    (asserts! (> staked-amount u0) ERR_INSUFFICIENT_BALANCE)
    
    ;; Transfer reduced amount to user (penalty stays in contract)
    (try! (as-contract (stx-transfer? withdrawal-amount tx-sender user)))
    
    ;; Remove user stake
    (map-delete user-stakes { user: user })
    
    ;; Update total staked
    (var-set total-staked (- (var-get total-staked) staked-amount))
    
    (ok withdrawal-amount)
  )
)

;; Read-only Functions

;; Get user's staked balance
(define-read-only (get-staked-balance (user principal))
  (match (map-get? user-stakes { user: user })
    stake-info (get amount stake-info)
    u0
  )
)

;; Get user's available rewards
(define-read-only (get-available-rewards (user principal))
  (calculate-rewards user)
)

;; Get comprehensive user information
(define-read-only (get-user-info (user principal))
  (match (map-get? user-stakes { user: user })
    stake-info
    (some {
      staked-amount: (get amount stake-info),
      stake-block: (get stake-block stake-info),
      blocks-staked: (- block-height (get stake-block stake-info)),
      available-rewards: (calculate-rewards user),
      total-rewards-claimed: (get total-rewards-claimed stake-info),
      can-unstake: (>= (- block-height (get stake-block stake-info)) LOCK_PERIOD)
    })
    none
  )
)

;; Get pool statistics
(define-read-only (get-pool-stats)
  {
    total-staked: (var-get total-staked),
    total-rewards-distributed: (var-get total-rewards-distributed),
    contract-balance: (stx-get-balance (as-contract tx-sender)),
    reward-rate: REWARD_RATE,
    minimum-stake: MINIMUM_STAKE,
    lock-period: LOCK_PERIOD,
    contract-active: (var-get contract-active)
  }
)

;; Get staking history for a user
(define-read-only (get-staking-history (user principal))
  (match (map-get? user-stakes { user: user })
    stake-info
    (some {
      initial-stake-block: (get stake-block stake-info),
      current-staked: (get amount stake-info),
      total-rewards-earned: (+ (get total-rewards-claimed stake-info) (calculate-rewards user)),
      days-staked: (/ (- block-height (get stake-block stake-info)) u144),
      effective-apy: (if (> (get amount stake-info) u0)
        (/ (* (+ (get total-rewards-claimed stake-info) (calculate-rewards user)) u100) (get amount stake-info))
        u0
      )
    })
    none
  )
)

;; Get total number of active stakers (simplified implementation)
(define-read-only (get-active-stakers-count)
  u0  ;; Simplified - returns 0 for now, can be enhanced later
)

;; Admin Functions (only contract owner)

;; Toggle contract active status
(define-public (toggle-contract-status)
  (begin
    (asserts! (is-eq tx-sender CONTRACT_OWNER) ERR_NOT_AUTHORIZED)
    (var-set contract-active (not (var-get contract-active)))
    (ok (var-get contract-active))
  )
)

;; Fund contract with STX for rewards
(define-public (fund-contract (amount uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT_OWNER) ERR_NOT_AUTHORIZED)
    (try! (stx-transfer? amount tx-sender (as-contract tx-sender)))
    (ok amount)
  )
)

;; Update reward rate (admin only)
(define-data-var current-reward-rate uint REWARD_RATE)

(define-public (update-reward-rate (new-rate uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT_OWNER) ERR_NOT_AUTHORIZED)
    (asserts! (<= new-rate u50) ERR_INVALID_AMOUNT) ;; Max 50% APY
    (var-set current-reward-rate new-rate)
    (ok new-rate)
  )
)

;; Get current reward rate
(define-read-only (get-current-reward-rate)
  (var-get current-reward-rate)
)

;; Emergency withdraw (admin only) - for contract maintenance
(define-public (emergency-withdraw (amount uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT_OWNER) ERR_NOT_AUTHORIZED)
    (asserts! (not (var-get contract-active)) ERR_NOT_AUTHORIZED) ;; Only when contract is inactive
    (try! (as-contract (stx-transfer? amount tx-sender CONTRACT_OWNER)))
    (ok amount)
  )
)
