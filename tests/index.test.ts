import { test, expect } from "bun:test";
import { Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import { Connection } from "@solana/web3.js";
import { NUMBER_SIZE, schema } from "./types";
import * as borsh from "borsh";

const adminKeypair = Keypair.generate();
const dataAccKeypair = Keypair.generate();

const PROGRAM_ID = "3XPmZ3CjsqgEkyvNVHg6eS6TJXXTvAVBjz4qsYLaRcTi";

test("Account is Initialized", async () => {
    const connection = new Connection("http://127.0.0.1:8899");

    const signature = await connection.requestAirdrop(adminKeypair.publicKey, 1 * LAMPORTS_PER_SOL);
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
    await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight });

    const data = await connection.getAccountInfo(adminKeypair.publicKey);

    const lamports = await connection.getMinimumBalanceForRentExemption(NUMBER_SIZE);

    const instruction = SystemProgram.createAccount({
        fromPubkey: adminKeypair.publicKey,
        newAccountPubkey: dataAccKeypair.publicKey,
        lamports: lamports,
        space: NUMBER_SIZE,
        programId: new PublicKey(PROGRAM_ID)
    });

    const acc_transaction = new Transaction();
    acc_transaction.add(instruction);
    
    const signature2 = await connection.sendTransaction(acc_transaction, [adminKeypair, dataAccKeypair]);
    await connection.confirmTransaction(signature2);

    console.log(dataAccKeypair.publicKey.toBase58());

    const dataAcc = await connection.getAccountInfo(dataAccKeypair.publicKey);
    if (!dataAcc) throw new Error("data account not found");
    const counter = borsh.deserialize(schema, dataAcc.data) as { number: number };

    console.log("Current count: " + counter.number);
})
