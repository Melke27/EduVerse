import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { LayoutDashboard, Wallet } from "lucide-react";
import { TransactionProvider } from "@/context/TransactionContext";
import InstitutionRegistrationForm from "@/components/dashboard/InstitutionRegistrationForm";
import CredentialIssuanceForm from "@/components/dashboard/CredentialIssuanceForm";

const Dashboard: React.FC = () => {
  const { connected, publicKey } = useWallet();

  return (
    <div className="relative">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-glow)" }} />

      <div className="relative container py-10 md:py-14">
        {/* Page header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">Institution Dashboard</h1>
              <p className="text-sm text-muted-foreground">Register and issue on-chain credentials</p>
            </div>
          </div>

          {connected && publicKey && (
            <div className="inline-flex items-center gap-2 self-start rounded-lg border border-border bg-secondary px-3.5 py-2 text-sm text-secondary-foreground">
              <Wallet className="h-4 w-4 text-primary" />
              <span className="font-mono text-xs">
                {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
              </span>
            </div>
          )}
        </div>

        {/* Forms grid — each form gets its own TransactionProvider so statuses are independent */}
        <div className="grid gap-8 lg:grid-cols-2">
          <TransactionProvider>
            <InstitutionRegistrationForm />
          </TransactionProvider>

          <TransactionProvider>
            <CredentialIssuanceForm />
          </TransactionProvider>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
