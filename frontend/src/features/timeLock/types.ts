export type SupportedToken = 'SOL' | 'USDC'

export type LockStatus = 'locked' | 'withdrawn'

export interface TimeLock {
  id: string
  ownerPubkey: string
  recipientPubkey?: string
  token: SupportedToken
  amount: number
  unlockTs: number
  createdAt: number
  status: LockStatus
}


