import React, { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { User, RefreshCw, Wallet, Loader2, AlertCircle, FolderOpen } from "lucide-react";
import { useStudentCredentials } from "@/hooks/useStudentCredentials";
import type { VerifiedCredential } from "@/lib/verificationApi";
import ConnectWalletPrompt from "@/components/portal/ConnectWalletPrompt";
import CredentialGalleryCard from "@/components/portal/CredentialGalleryCard";
import CredentialDetailModal from "@/components/portal/CredentialDetailModal";

const StudentPortal: React.FC = () => {
  const { connected, publicKey } = useWallet();
  const { credentials, phase, error, refetch } = useStudentCredentials();
  const [selected, setSelected] = useState<VerifiedCredential | null>(null);

  /* ── Not connected ── */
  if (!connected) {
    return (
      <div className="relative">
        <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-glow)" }} />
        <div className="relative container flex min-h-[60vh] items-center justify-center py-16">
          <ConnectWalletPrompt />
        </div>
      </div>
    );
  }

  /* ── Connected ── */
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-glow)" }} />

      <div className="relative container py-10 md:py-14">
        {/* Header row */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">My Credentials</h1>
              <p className="text-sm text-muted-foreground">Academic credentials linked to your wallet</p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start">
            {/* Wallet badge */}
            {publicKey && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-3.5 py-2 text-sm text-secondary-foreground">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="font-mono text-xs">
                  {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
                </span>
              </div>
            )}

            {/* Refresh */}
            <button
              onClick={refetch}
              disabled={phase === "loading"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              aria-label="Refresh credentials"
            >
              <RefreshCw className={`h-4 w-4 ${phase === "loading" ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Loading */}
        {phase === "loading" && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-primary" />
            <p className="text-sm">Fetching your credentials...</p>
          </div>
        )}

        {/* Error */}
        {phase === "error" && (
          <div className="mx-auto flex max-w-lg items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Failed to load credentials</p>
              <p className="mt-0.5 text-xs opacity-80">{error}</p>
            </div>
          </div>
        )}

        {/* Empty state */}
        {phase === "success" && credentials.length === 0 && (
          <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
              <FolderOpen className="h-8 w-8" />
            </div>
            <h3 className="mb-1 text-lg font-semibold text-foreground">No Credentials Yet</h3>
            <p className="text-sm text-muted-foreground">
              You don't have any EduVerse credentials yet. Once an institution issues a credential to your wallet, it
              will appear here.
            </p>
          </div>
        )}

        {/* Gallery grid */}
        {phase === "success" && credentials.length > 0 && (
          <>
            <p className="mb-5 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{credentials.length}</span> credential
              {credentials.length !== 1 ? "s" : ""} found
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {credentials.map((c) => (
                <CredentialGalleryCard key={c.mint_address} credential={c} onClick={() => setSelected(c)} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Detail slide-over */}
      {selected && <CredentialDetailModal credential={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default StudentPortal;
