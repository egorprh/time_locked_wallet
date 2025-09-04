const anchor = require("@coral-xyz/anchor");

describe("time_locked_wallet", () => {
  // Configure the client to use the local cluster.
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.TimeLockedWallet;

  const systemProgram = anchor.web3.SystemProgram.programId;

  async function airdrop(pubkey, lamports) {
    const sig = await provider.connection.requestAirdrop(pubkey, lamports);
    await provider.connection.confirmTransaction(sig, "confirmed");
  }

  it("initialize_lock and withdraw (happy path)", async () => {
    const owner = provider.wallet.payer;
    await airdrop(owner.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);

    const [lockPda] = await anchor.web3.PublicKey.findProgramAddress(
      [Buffer.from("lock"), owner.publicKey.toBuffer()],
      program.programId
    );

    const [fundsPda] = await anchor.web3.PublicKey.findProgramAddress(
      [Buffer.from("lock_funds"), owner.publicKey.toBuffer()],
      program.programId
    );

    const amount = 1_000_000; // 0.001 SOL in lamports
    const now = Math.floor(Date.now() / 1000);
    const unlockTs = new anchor.BN(now + 5); // 5 seconds from now

    // Initialize lock
    await program.methods
      .initializeLock(new anchor.BN(amount), unlockTs)
      .accounts({
        owner: owner.publicKey,
        lockAccount: lockPda,
        fundsAccount: fundsPda,
        systemProgram,
      })
      .rpc();

    // Verify funds PDA received the lamports
    const fundsPdaBalanceAfterInit = await provider.connection.getBalance(fundsPda);
    if (fundsPdaBalanceAfterInit < amount) {
      throw new Error("Funds PDA did not receive expected lamports");
    }

    // Wait for unlock time
    await new Promise((r) => setTimeout(r, 6000)); // Wait 6 seconds

    // Withdraw funds
    await program.methods
      .withdraw()
      .accounts({
        owner: owner.publicKey,
        lockAccount: lockPda,
        fundsAccount: fundsPda,
        systemProgram,
      })
      .rpc();

    // Verify both PDAs are closed and empty
    const fundsPdaBalanceAfterWithdraw = await provider.connection.getBalance(fundsPda);
    if (fundsPdaBalanceAfterWithdraw !== 0) {
      throw new Error("Funds PDA should be closed and empty after withdraw");
    }
  });

  it("rejects zero amount and early withdraw", async () => {
    const owner = provider.wallet.payer;
    await airdrop(owner.publicKey, 1 * anchor.web3.LAMPORTS_PER_SOL);

    // Use different seeds for this test to avoid conflicts
    const [lockPda] = await anchor.web3.PublicKey.findProgramAddress(
      [Buffer.from("lock_test"), owner.publicKey.toBuffer()],
      program.programId
    );

    const [fundsPda] = await anchor.web3.PublicKey.findProgramAddress(
      [Buffer.from("lock_funds_test"), owner.publicKey.toBuffer()],
      program.programId
    );

    const now = Math.floor(Date.now() / 1000);
    const unlockTs = new anchor.BN(now + 10);

    // Test: zero amount should fail
    await assertRejects(
      program.methods
        .initializeLock(new anchor.BN(0), unlockTs)
        .accounts({ 
          owner: owner.publicKey, 
          lockAccount: lockPda, 
          fundsAccount: fundsPda,
          systemProgram 
        })
        .rpc()
    );

    // Test: initialize with valid amount
    await program.methods
      .initializeLock(new anchor.BN(500_000), unlockTs)
      .accounts({ 
        owner: owner.publicKey, 
        lockAccount: lockPda, 
        fundsAccount: fundsPda,
        systemProgram 
      })
      .rpc();

    // Test: early withdraw should fail
    await assertRejects(
      program.methods
        .withdraw()
        .accounts({ 
          owner: owner.publicKey, 
          lockAccount: lockPda, 
          fundsAccount: fundsPda,
          systemProgram 
        })
        .rpc()
    );
  });

  async function assertRejects(promise) {
    let failed = false;
    try {
      await promise;
    } catch (_) {
      failed = true;
    }
    if (!failed) throw new Error("Expected call to be rejected");
  }
});
