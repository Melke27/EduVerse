import React, { useState, useCallback } from "react";
import { ShieldCheck, AlertCircle } from "lucide-react";
import VerificationSearchBar from "@/components/verify/VerificationSearchBar";
import CredentialCard from "@/components/verify/CredentialCard";
import EmptyState from "@/components/verify/EmptyState";
import { fetchVerification, type VerifiedCredential } from "@/lib/verificationApi";

type Phase = "initial" | "loading" | "results" | "empty" | "error";

const Verify: React.FC = () => {
  const [phase, setPhase] = useState<Phase>("initial");
  const [credentials, setCredentials] = useState<VerifiedCredential[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSearch = useCallback(async (query: string) => {
    setPhase("loading");
    setErrorMsg("");
    try {
      const res = await fetchVerification(query);
      if (res.found && res.credentials.length > 0) {
        setCredentials(res.credentials);
        setPhase("results");
      } else {
        setCredentials([]);
        setPhase("empty");
      }
    } catch (err: unknown) {
      setCredentials([]);
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setPhase("error");
    }
  }, []);

  return (
    <div className="relative">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-glow)" }} />

      <div className="relative container py-12 md:py-16">
        {/* Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Credential <span className="text-primary">Verification</span>
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Instantly verify the authenticity of academic credentials issued on the Solana blockchain.
          </p>
        </div>

        {/* Search bar */}
        <VerificationSearchBar onSearch={handleSearch} isLoading={phase === "loading"} />

        {/* Results area */}
        <div className="mt-10">
          {phase === "initial" && <EmptyState variant="initial" />}
          {phase === "empty" && <EmptyState variant="not-found" />}

          {phase === "error" && (
            <div className="mx-auto flex max-w-lg items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          {phase === "results" && (
            <>
              <p className="mb-5 text-sm text-muted-foreground">
                Found <span className="font-semibold text-foreground">{credentials.length}</span>{" "}
                credential{credentials.length !== 1 ? "s" : ""}
              </p>
              <div className="grid gap-6 md:grid-cols-2">
                {credentials.map((c) => (
                  <CredentialCard key={c.mint_address} credential={c} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Verify;
