## Time Locked Wallet — Руководство по запуску

Ниже — краткие инструкции, как запустить локально Solana-программу (Anchor) и фронтенд (Vite + React).

### Структура репозитория
- `program/time_locked_wallet` — Anchor-проект c программой `time_locked_wallet`
- `frontend` — Vite + React фронтенд

### Предварительные требования
- Node.js 18+ и npm (или yarn/pnpm)
- Rust и cargo (`rustup`)
- Solana CLI (`solana --version`)
- Anchor CLI 0.29.x (`anchor --version`)

### Конфигурация
- Program ID зашит в коде: см. `program/time_locked_wallet/programs/time_locked_wallet/src/lib.rs` (`declare_id!("5xMoYfL5AKByhUdBnti9CMNxspMNwYGbSeDhx5Ryj1de");`) и в `program/time_locked_wallet/Anchor.toml` в секции `[programs.localnet]`.
- Провайдер в `Anchor.toml` настроен на Localnet и кошелек: `[provider] cluster = "Localnet", wallet = "~/.config/solana/id.json"`.

## Запуск локальной сети и программы (Anchor)
1) Установите/обновите ключ и RPC Localnet
```bash
solana config set --url http://127.0.0.1:8899
solana-keygen new --no-bip39-passphrase -s -o ~/.config/solana/id.json
```

2) Запустите локальный валидатор (в отдельном терминале)
```bash
solana-test-validator --reset
```

3) Пополните SOL для кошелька провайдера
```bash
solana airdrop 10
```

4) Соберите и задеплойте программу
```bash
cd program/time_locked_wallet
anchor build
anchor deploy
```

После сборки IDL и типы будут в `program/time_locked_wallet/target/idl/time_locked_wallet.json` и `program/time_locked_wallet/target/types/time_locked_wallet.ts`.

5) (Опционально) Запустите тесты Anchor (Mocha)
```bash
cd program/time_locked_wallet
yarn install
yarn test
```

## Запуск фронтенда (Vite + React)
1) Установка зависимостей
```bash
cd frontend
npm install
```

2) Запуск дев-сервера
```bash
npm run dev
```

3) RPC-эндпоинт
- По умолчанию фронтенд указывает Mainnet RPC в `frontend/src/app/providers/WalletProviders.tsx`:
  ```ts
  const endpoint = useMemo(() => 'https://api.mainnet-beta.solana.com', [])
  ```
- Для работы с локально задеплоенной программой смените на Localnet:
  ```ts
  const endpoint = useMemo(() => 'http://127.0.0.1:8899', [])
  ```

После этого обновите страницу, подключите кошелек (Phantom/Backpack) и взаимодействуйте с приложением. Для корректной работы на Localnet кошелек должен быть переключен на Localnet и иметь SOL (см. airdrop выше).

## Частые проблемы
- Программа не находится с фронта: убедитесь, что Program ID в `lib.rs` совпадает с адресом, на который был деплой, и что фронтенд указывает на тот же RPC (Localnet vs Mainnet).
- Недостаточно средств: сделайте `solana airdrop 10` для вашего провайдера/кошелька в Localnet.
- Версии Anchor/Solana: используйте версии, указанные в `Anchor.toml` и зависимости в `program/time_locked_wallet/package.json`.

## Полезные команды
```bash
# Сборка/деплой программы
cd program/time_locked_wallet && anchor build && anchor deploy

# Запуск локального валидатора
solana-test-validator --reset

# Airdrop SOL на Localnet
solana airdrop 10 <YOUR_PUBLIC_KEY>

# Запуск фронтенда
cd frontend && npm run dev
```


