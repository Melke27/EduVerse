import React from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Wallet } from "lucide-react";

const ConnectWalletPrompt: React.FC = () => (
  <div className="mx-auto flex max-w-md flex-col items-center rounded-xl border border-border bg-card p-10 text-center shadow-[var(--shadow-card)]">
    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
      <Wallet className="h-8 w-8" />
    </div>
    <h2 className="mb-2 text-xl font-bold text-foreground">Connect Your Wallet</h2>
    <p className="mb-6 text-sm text-muted-foreground">
      Connect your Solana wallet to view your EduVerse credentials and share them with employers or institutions.
    </p>
    <WalletMultiButton />
  </div>
);

export default ConnectWalletPrompt;
