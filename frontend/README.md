# Time‑Locked Wallet – Frontend

A simple React + Vite + TypeScript UI that simulates a time‑locked wallet on Solana. Users can connect Phantom or Backpack, create a lock for SOL or USDC with an unlock time, view current locks, and withdraw after the unlock moment. On‑chain logic is simulated entirely on the client.

## Features

- Connect Phantom or Backpack via Solana Wallet Adapter
- Create a time‑locked deposit
  - Token: SOL or USDC (simulated)
  - Amount
  - Unlock time (datetime)
  - Recipient (optional) – informational for now
- View your locks
  - Amount, token, status badge
  - Unlock timestamp
  - Recipient (if set)
- Withdraw after unlock time (simulated state update)
- State persistence in localStorage

## Architecture

- UI: React 19, Vite 7, Tailwind CSS v4
- Wallets: `@solana/wallet-adapter-react`, `@solana/wallet-adapter-phantom`, `@solana/wallet-adapter-backpack`
- State: Zustand with `persist` middleware
- Types/validation: TypeScript + Zod

### Key modules

- `src/app/providers/WalletProviders.tsx`
  - Sets up Solana `ConnectionProvider`, `WalletProvider`, and `WalletModalProvider` with Phantom and Backpack.
- `src/features/timeLock/types.ts`
  - Types for `TimeLock`, token enum, and lock status.
- `src/features/timeLock/store.ts`
  - Simulated store using Zustand + `persist`.
  - `createLock(...)`: adds a new lock after a short artificial delay.
  - `withdraw(id)`: enforces time check and marks lock as withdrawn.
- `src/components/CreateLockForm.tsx`
  - Form to create a time lock with validation (amount > 0, future unlock time).
- `src/components/WalletStateCard.tsx`
  - Displays the user’s locks: amount/token, status badge, unlock time, optional recipient, and a withdraw button.
- `src/components/WalletConnectButton.tsx`
  - Address line plus a full‑width connect button (mobile‑friendly).
- `src/App.tsx`
  - Page layout, sections, and composition of providers/components.

## Behavior Notes

- This is a simulation: no real Solana transactions are sent. The store acts like a PDA ledger in memory with localStorage persistence.
- Withdraw is only allowed when `now >= unlockTs` and status is `locked`.
- The optional Recipient is recorded as metadata; authorization isn’t enforced client‑side.

## Styling

- Tailwind v4 with PostCSS plugin `@tailwindcss/postcss`.
- Minimal, clean, responsive layout; buttons and inputs use Tailwind utility classes and a shared `.btn` class.

## Folder Structure (excerpt)

```
frontend/
  src/
    app/providers/WalletProviders.tsx
    components/
      CreateLockForm.tsx
      WalletConnectButton.tsx
      WalletStateCard.tsx
      WithdrawButton.tsx
    features/timeLock/
      store.ts
      types.ts
    App.tsx
    index.css
    main.tsx
  postcss.config.js
  vite.config.ts
```

## Requirements

- Node.js 22.12 (use `nvm`)

## Run locally

```bash
# 1) Use requested Node version
nvm use 22.12

# 2) Install deps (inside frontend/)
cd frontend
npm install

# 3) Start dev server
npm run dev

# Open the URL printed by Vite (e.g. http://localhost:5173)
```

## Notes for Development

- If you see a PostCSS error about Tailwind v4, ensure `@tailwindcss/postcss` is installed and `postcss.config.js` contains:

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}
```

- Tailwind entry is imported via `@import "tailwindcss";` at the top of `src/index.css`.
