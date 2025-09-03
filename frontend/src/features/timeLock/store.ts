import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { TimeLock, SupportedToken } from './types'

interface TimeLockState {
  locks: TimeLock[]
  createLock: (input: {
    ownerPubkey: string
    recipientPubkey?: string
    token: SupportedToken
    amount: number
    unlockTs: number
  }) => Promise<TimeLock>
  withdraw: (id: string) => Promise<void>
}

export const useTimeLockStore = create<TimeLockState>()(
  persist(
    (set, get) => ({
      locks: [],
      async createLock({ ownerPubkey, recipientPubkey, token, amount, unlockTs }) {
        await new Promise((r) => setTimeout(r, 600))
        const created: TimeLock = {
          id: uuidv4(),
          ownerPubkey,
          recipientPubkey,
          token,
          amount,
          unlockTs,
          createdAt: Date.now() / 1000,
          status: 'locked',
        }
        set({ locks: [created, ...get().locks] })
        return created
      },
      async withdraw(id: string) {
        const now = Math.floor(Date.now() / 1000)
        const current = get().locks
        const target = current.find((l) => l.id === id)
        if (!target) throw new Error('Lock not found')
        if (target.status !== 'locked') throw new Error('Already withdrawn')
        if (now < target.unlockTs) throw new Error('Too early to withdraw')
        await new Promise((r) => setTimeout(r, 500))
        set({
          locks: current.map((l) => (l.id === id ? { ...l, status: 'withdrawn' } : l)),
        })
      },
    }),
    { name: 'time-lock-store' },
  ),
)


