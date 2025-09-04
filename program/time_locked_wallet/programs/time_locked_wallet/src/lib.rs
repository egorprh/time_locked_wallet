use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("5xMoYfL5AKByhUdBnti9CMNxspMNwYGbSeDhx5Ryj1de");

#[program]
pub mod time_locked_wallet {
    use super::*;

    /// Initialize a time-locked wallet with specified amount and unlock timestamp
    pub fn initialize_lock(
        ctx: Context<InitializeLock>,
        amount: u64,
        unlock_timestamp: i64,
    ) -> Result<()> {
        // Validate amount
        require!(amount > 0, TimeLockError::InvalidAmount);

        // Validate unlock timestamp is in the future
        let clock = Clock::get()?;
        require!(
            unlock_timestamp > clock.unix_timestamp,
            TimeLockError::UnlockMustBeInFuture
        );

        // Initialize lock account (metadata)
        let lock_account = &mut ctx.accounts.lock_account;
        lock_account.owner = ctx.accounts.owner.key();
        lock_account.amount = amount;
        lock_account.unlock_timestamp = unlock_timestamp;
        lock_account.bump = ctx.bumps.lock_account;

        // Initialize funds account (minimal data)
        let funds_account = &mut ctx.accounts.funds_account;
        funds_account.bump = ctx.bumps.funds_account;

        // Transfer lamports from owner to the funds PDA
        let cpi_accounts = system_program::Transfer {
            from: ctx.accounts.owner.to_account_info(),
            to: ctx.accounts.funds_account.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            cpi_accounts,
        );
        system_program::transfer(cpi_ctx, amount)?;

        msg!("Time-locked wallet initialized with {} lamports", amount);
        Ok(())
    }

    /// Withdraw funds from the time-locked wallet after unlock time
    pub fn withdraw(ctx: Context<Withdraw>) -> Result<()> {
        let lock_account = &mut ctx.accounts.lock_account;
        let clock = Clock::get()?;

        // Validate owner
        require_keys_eq!(
            ctx.accounts.owner.key(),
            lock_account.owner,
            TimeLockError::Unauthorized
        );

        // Validate unlock time has passed
        require!(
            clock.unix_timestamp >= lock_account.unlock_timestamp,
            TimeLockError::TooEarlyToWithdraw
        );

        // Validate there are funds to withdraw
        require!(lock_account.amount > 0, TimeLockError::NothingToWithdraw);

        let withdraw_amount = lock_account.amount;

        // Transfer lamports from funds PDA to owner using invoke_signed
        // This is the correct way to transfer from a PDA to a user account
        let seeds: &[&[u8]] = &[
            b"lock_funds",
            lock_account.owner.as_ref(),
            &[ctx.bumps.funds_account],
        ];

        let cpi_accounts = system_program::Transfer {
            from: ctx.accounts.funds_account.to_account_info(),
            to: ctx.accounts.owner.to_account_info(),
        };
        
        let cpi_ctx = CpiContext::new_with_signer(
            ctx.accounts.system_program.to_account_info(),
            cpi_accounts,
            &[seeds],
        );
        system_program::transfer(cpi_ctx, withdraw_amount)?;

        // Zero out the lock account data
        lock_account.amount = 0;
        lock_account.unlock_timestamp = 0;

        msg!("Withdrew {} lamports from time-locked wallet", withdraw_amount);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeLock<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        init,
        payer = owner,
        space = 8 + LockAccount::SIZE,
        seeds = [b"lock", owner.key().as_ref()],
        bump
    )]
    pub lock_account: Account<'info, LockAccount>,

    #[account(
        init,
        payer = owner,
        space = 8 + FundsAccount::SIZE,
        seeds = [b"lock_funds", owner.key().as_ref()],
        bump
    )]
    pub funds_account: Account<'info, FundsAccount>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    pub owner: Signer<'info>,

    #[account(
        mut,
        seeds = [b"lock", lock_account.owner.as_ref()],
        bump = lock_account.bump,
        has_one = owner,
        close = owner
    )]
    pub lock_account: Account<'info, LockAccount>,

    #[account(
        mut,
        seeds = [b"lock_funds", lock_account.owner.as_ref()],
        bump,
        close = owner
    )]
    pub funds_account: Account<'info, FundsAccount>,

    pub system_program: Program<'info, System>,
}

#[account]
pub struct LockAccount {
    pub owner: Pubkey,        // 32 bytes
    pub amount: u64,          // 8 bytes
    pub unlock_timestamp: i64, // 8 bytes
    pub bump: u8,             // 1 byte
}

impl LockAccount {
    pub const SIZE: usize = 32 + 8 + 8 + 1;
}

#[account]
pub struct FundsAccount {
    pub bump: u8,             // 1 byte - minimal data needed
}

impl FundsAccount {
    pub const SIZE: usize = 1;
}

#[error_code]
pub enum TimeLockError {
    #[msg("Amount must be greater than zero")]
    InvalidAmount,
    #[msg("Unlock timestamp must be in the future")]
    UnlockMustBeInFuture,
    #[msg("Too early to withdraw - unlock time has not passed")]
    TooEarlyToWithdraw,
    #[msg("Unauthorized - only the owner can withdraw")]
    Unauthorized,
    #[msg("Nothing to withdraw - account is empty")]
    NothingToWithdraw,
}
