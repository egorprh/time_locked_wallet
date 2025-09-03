import './App.css'
import { WalletProviders } from './app/providers/WalletProviders'
import { WalletConnectButton } from './components/WalletConnectButton'
import { CreateLockForm } from './components/CreateLockForm'
import { WalletStateCard } from './components/WalletStateCard'

function App() {
  return (
    <WalletProviders>
      <div className="container-app max-w-xl sm:max-w-2xl lg:max-w-3xl space-y-6">
        <header className="flex flex-col gap-4 items-start">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Time-Locked Wallet</h1>
            <p className="mt-1 text-sm text-gray-500">Lock SOL/USDC until a chosen time, then withdraw.</p>
          </div>
          <div className="w-full sm:w-auto">
            <WalletConnectButton />
          </div>
        </header>

        <section className="rounded-xl border bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-medium">Create a lock</h2>
          <CreateLockForm />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-medium">Your locks</h2>
          <WalletStateCard />
        </section>
      </div>
    </WalletProviders>
  )
}

export default App
