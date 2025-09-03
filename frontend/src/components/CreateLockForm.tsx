import { FC, useMemo, useState } from 'react'
import { z } from 'zod'
import { useWallet } from '@solana/wallet-adapter-react'
import { useTimeLockStore } from '../features/timeLock/store'

const schema = z.object({
  token: z.enum(['SOL', 'USDC']),
  amount: z.number().positive(),
  unlockIso: z.string().min(1),
  recipient: z.string().optional(),
})

export const CreateLockForm: FC = () => {
  const { publicKey } = useWallet()
  const createLock = useTimeLockStore((s) => s.createLock)
  const [token, setToken] = useState<'SOL' | 'USDC'>('SOL')
  const [amount, setAmount] = useState<string>('')
  const [unlockIso, setUnlockIso] = useState<string>('')
  const [recipient, setRecipient] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = useMemo(() => !!publicKey && !!amount && !!unlockIso, [publicKey, amount, unlockIso])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!publicKey) {
      setError('Connect wallet first')
      return
    }
    const parsed = schema.safeParse({
      token,
      amount: Number(amount),
      unlockIso,
      recipient: recipient || undefined,
    })
    if (!parsed.success) {
      setError('Invalid form data')
      return
    }
    const unlockTs = Math.floor(new Date(parsed.data.unlockIso).getTime() / 1000)
    if (Number.isNaN(unlockTs) || unlockTs <= Math.floor(Date.now() / 1000)) {
      setError('Unlock time must be in the future')
      return
    }
    setLoading(true)
    try {
      await createLock({
        ownerPubkey: publicKey.toBase58(),
        recipientPubkey: parsed.data.recipient,
        token: parsed.data.token,
        amount: parsed.data.amount,
        unlockTs,
      })
      setAmount('')
      setUnlockIso('')
      setRecipient('')
    } catch (e: any) {
      setError(e?.message || 'Failed to create lock')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <label className="text-sm text-gray-700">Token</label>
        <select
          value={token}
          onChange={(e) => setToken(e.target.value as 'SOL' | 'USDC')}
          className="rounded-md border px-3 py-2"
        >
          <option value="SOL">SOL</option>
          <option value="USDC">USDC</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <label className="text-sm text-gray-700">Amount</label>
        <input
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className="rounded-md border px-3 py-2"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <label className="text-sm text-gray-700">Unlock time</label>
        <input
          type="datetime-local"
          value={unlockIso}
          onChange={(e) => setUnlockIso(e.target.value)}
          className="rounded-md border px-3 py-2"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <label className="text-sm text-gray-700">Recipient (optional)</label>
        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Recipient pubkey"
          className="rounded-md border px-3 py-2"
        />
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="pt-2">
        <button
          type="submit"
          disabled={!canSubmit || loading}
          className="btn"
        >
          {loading ? 'Creating…' : 'Create lock'}
        </button>
      </div>
    </form>
  )
}


