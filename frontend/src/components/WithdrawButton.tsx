import { FC, useMemo, useState } from 'react'
import { useTimeLockStore } from '../features/timeLock/store'

export const WithdrawButton: FC<{ lockId: string; unlockTs: number; status: 'locked' | 'withdrawn' }> = ({ lockId, unlockTs, status }) => {
  const withdraw = useTimeLockStore((s) => s.withdraw)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const now = Math.floor(Date.now() / 1000)
  const canWithdraw = useMemo(() => status === 'locked' && now >= unlockTs, [status, now, unlockTs])

  const onClick = async () => {
    setError(null)
    setLoading(true)
    try {
      await withdraw(lockId)
    } catch (e: any) {
      setError(e?.message || 'Withdraw failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-2">
      <button
        onClick={onClick}
        disabled={!canWithdraw || loading}
        className="btn bg-emerald-600 hover:bg-emerald-700"
      >
        {loading ? 'Withdrawing…' : 'Withdraw'}
      </button>
      {error && <div className="text-sm text-red-600 mt-1">{error}</div>}
    </div>
  )
}


