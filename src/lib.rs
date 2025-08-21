use borsh::{BorshDeserialize, BorshSerialize};
use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint::ProgramResult,
    entrypoint,
    msg,
    pubkey::Pubkey
};

#[derive(BorshDeserialize, BorshSerialize)]
enum InstructionType {
    Increment(u32),
    Decrement(u32)
}

#[derive(BorshDeserialize, BorshSerialize)]
struct AccountData {
    number: u32,
}

entrypoint!(contract);

pub fn contract(
    _program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8]
) -> ProgramResult {
    let cur_account = next_account_info(&mut accounts.iter())?;
    let mut acc_data = AccountData::try_from_slice(&cur_account.data.borrow())?;
    
    match InstructionType::try_from_slice(instruction_data)? {
        InstructionType::Increment(n) => {
            acc_data.number += 1;

        },
        InstructionType::Decrement(n) => {
            msg!("Decrementing value");
            acc_data.number -= 1;
        }
    }

    acc_data.serialize(&mut *cur_account.data.borrow_mut())?;

    Ok(())
}