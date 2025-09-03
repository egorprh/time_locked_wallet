import { FC } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'

export const WalletConnectButton: FC = () => {
  const { publicKey } = useWallet()
  return (
    <div className="flex flex-col items-stretch gap-2 w-full">
      <div className="text-xs sm:text-sm text-gray-600 truncate">
        {publicKey ? `Connected: ${publicKey.toBase58()}` : 'Not connected'}
      </div>
      <div>
        <WalletMultiButton className="btn w-full" />
      </div>
    </div>
  )
}


