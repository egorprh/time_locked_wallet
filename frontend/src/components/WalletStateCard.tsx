import { FC, useMemo } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { useTimeLockStore } from '../features/timeLock/store'
import { format } from 'date-fns'
import { WithdrawButton } from './WithdrawButton'

export const WalletStateCard: FC = () => {
  const { publicKey } = useWallet()
  const locks = useTimeLockStore((s) => s.locks)
  const myLocks = useMemo(() => {
    const owner = publicKey?.toBase58()
    return owner ? locks.filter((l) => l.ownerPubkey === owner) : []
  }, [locks, publicKey])

  if (!publicKey) {
    return (
      <div className="rounded-lg border bg-white p-4">
        <p className="text-gray-600">Connect wallet to view locks.</p>
      </div>
    )
  }

  if (myLocks.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-4">
        <p className="text-gray-600">No locks yet. Create one above.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {myLocks.map((l) => (
        <div key={l.id} className="rounded-xl border bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-medium text-base sm:text-lg">{l.amount} {l.token}</div>
            <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${l.status === 'locked' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
              {l.status}
            </span>
          </div>
          <div className="mt-2 text-sm text-gray-600">Unlocks at: {format(l.unlockTs * 1000, 'yyyy-MM-dd HH:mm')}</div>
          {l.recipientPubkey && (
            <div className="mt-1 text-sm text-gray-600 break-all">
              Recipient: {l.recipientPubkey}
            </div>
          )}
          <div className="mt-3">
            <WithdrawButton lockId={l.id} unlockTs={l.unlockTs} status={l.status} />
          </div>
        </div>
      ))}
    </div>
  )
}


