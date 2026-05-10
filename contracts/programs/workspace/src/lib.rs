use anchor_lang::prelude::*;
use mpl_core::instructions::{CreateCollectionV1CpiBuilder, CreateV1CpiBuilder};
use mpl_core::types::{Plugin, PermanentFreezeDelegate, PluginAuthority, PluginAuthorityPair};

declare_id!("DdQUPqm8vrSJExMRkAdE2ARLT9T8HiJZCsNAxWZ3yET3");

#[program]
pub mod workspace {
    use super::*;

    // No initialize_config params required — this program uses initialize_institution instead
    // authority: Pubkey, Institution wallet authority, 9xQeW...VFin
    pub fn initialize_config(ctx: Context<InitializeConfig>) -> Result<()> {
        let config = &mut ctx.accounts.config;
        config.bump = ctx.bumps.config;
        config.authority = ctx.accounts.authority.key();
        config.is_active = true;
        config.is_paused = false;
        config.version = 1;
        Ok(())
    }

    pub fn initialize_institution(
        ctx: Context<InitializeInstitution>,
        institution_name: String,
        symbol: String,
    ) -> Result<()> {
        require!(institution_name.len() <= 64, EduVerseError::InstitutionNameTooLong);
        require!(symbol.len() <= 10, EduVerseError::SymbolTooLong);

        CreateCollectionV1CpiBuilder::new(&ctx.accounts.mpl_core_program)
            .collection(&ctx.accounts.collection)
            .payer(&ctx.accounts.authority)
            .system_program(&ctx.accounts.system_program)
            .name(institution_name.clone())
            .uri(String::new())
            .plugins(vec![PluginAuthorityPair {
                plugin: Plugin::PermanentFreezeDelegate(PermanentFreezeDelegate { frozen: true }),
                authority: Some(PluginAuthority::None),
            }])
            .invoke()?;

        let institution = &mut ctx.accounts.institution_account;
        institution.authority = ctx.accounts.authority.key();
        institution.collection_mint = ctx.accounts.collection.key();
        institution.institution_name = institution_name;
        institution.symbol = symbol;
        institution.bump = ctx.bumps.institution_account;

        Ok(())
    }

    pub fn mint_credential(
        ctx: Context<MintCredential>,
        credential_name: String,
        credential_uri: String,
    ) -> Result<()> {
        require!(credential_name.len() <= 64, EduVerseError::CredentialNameTooLong);
        require!(credential_uri.len() <= 200, EduVerseError::CredentialUriTooLong);

        let institution = &ctx.accounts.institution_account;
        require!(
            ctx.accounts.authority.key() == institution.authority,
            EduVerseError::UnauthorizedInstitution
        );
        require!(
            ctx.accounts.collection.key() == institution.collection_mint,
            EduVerseError::CollectionMismatch
        );

        CreateV1CpiBuilder::new(&ctx.accounts.mpl_core_program)
            .asset(&ctx.accounts.asset)
            .collection(Some(&ctx.accounts.collection.to_account_info()))
            .payer(&ctx.accounts.authority)
            .owner(Some(&ctx.accounts.student))
            .system_program(&ctx.accounts.system_program)
            .name(credential_name)
            .uri(credential_uri)
            .plugins(vec![PluginAuthorityPair {
                plugin: Plugin::PermanentFreezeDelegate(PermanentFreezeDelegate { frozen: true }),
                authority: Some(PluginAuthority::None),
            }])
            .invoke()?;

        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(
        init,
        seeds = [b"config", authority.key().as_ref()],
        bump,
        payer = authority,
        space = 8 + Config::LEN
    )]
    pub config: Account<'info, Config>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct Config {
    pub bump: u8,
    pub authority: Pubkey,
    pub is_active: bool,
    pub is_paused: bool,
    pub version: u8,
}

impl Config {
    pub const LEN: usize = 1 + 32 + 1 + 1 + 1;
}

#[derive(Accounts)]
#[instruction(institution_name: String, symbol: String)]
pub struct InitializeInstitution<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        seeds = [b"institution", authority.key().as_ref()],
        bump,
        payer = authority,
        space = 8 + InstitutionAccount::LEN
    )]
    pub institution_account: Account<'info, InstitutionAccount>,

    #[account(mut)]
    pub collection: Signer<'info>,

    pub system_program: Program<'info, System>,

    /// CHECK: Metaplex Core program validated by address constraint
    #[account(address = mpl_core::ID)]
    pub mpl_core_program: UncheckedAccount<'info>,
}

#[derive(Accounts)]
#[instruction(credential_name: String, credential_uri: String)]
pub struct MintCredential<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        seeds = [b"institution", authority.key().as_ref()],
        bump = institution_account.bump,
        constraint = institution_account.authority == authority.key() @ EduVerseError::UnauthorizedInstitution,
        constraint = institution_account.collection_mint == collection.key() @ EduVerseError::CollectionMismatch,
    )]
    pub institution_account: Account<'info, InstitutionAccount>,

    /// CHECK: Metaplex Core collection asset, validated via institution_account constraint
    #[account(mut)]
    pub collection: UncheckedAccount<'info>,

    #[account(mut)]
    pub asset: Signer<'info>,

    /// CHECK: Student wallet that will own the credential NFT — not a signer
    pub student: UncheckedAccount<'info>,

    pub system_program: Program<'info, System>,

    /// CHECK: Metaplex Core program validated by address constraint
    #[account(address = mpl_core::ID)]
    pub mpl_core_program: UncheckedAccount<'info>,
}

#[account]
pub struct InstitutionAccount {
    pub authority: Pubkey,
    pub collection_mint: Pubkey,
    pub institution_name: String,
    pub symbol: String,
    pub bump: u8,
}

impl InstitutionAccount {
    pub const LEN: usize = 32 + 32 + (4 + 64) + (4 + 10) + 1;
}

#[error_code]
pub enum EduVerseError {
    #[msg("Institution name exceeds maximum length of 64 characters")]
    InstitutionNameTooLong,
    #[msg("Symbol exceeds maximum length of 10 characters")]
    SymbolTooLong,
    #[msg("Credential name exceeds maximum length of 64 characters")]
    CredentialNameTooLong,
    #[msg("Credential URI exceeds maximum length of 200 characters")]
    CredentialUriTooLong,
    #[msg("Unauthorized: caller is not the institution authority")]
    UnauthorizedInstitution,
    #[msg("Collection mint does not match institution record")]
    CollectionMismatch,
}
