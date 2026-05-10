import React from "react";
import { useTransaction, type TxStatus } from "@/context/TransactionContext";
import { CheckCircle, AlertCircle, Loader2, X } from "lucide-react";

const statusConfig: Record<TxStatus, { icon: React.ElementType; label: string; style: string } | null> = {
  idle: null,
  submitting: { icon: Loader2, label: "Submitting to backend...", style: "border-primary/30 bg-primary/5 text-primary" },
  signing: { icon: Loader2, label: "Please sign the transaction in your wallet.", style: "border-primary/30 bg-primary/5 text-primary" },
  confirming: { icon: Loader2, label: "Confirming on Solana...", style: "border-primary/30 bg-primary/5 text-primary" },
  success: { icon: CheckCircle, label: "Transaction confirmed!", style: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" },
  error: { icon: AlertCircle, label: "", style: "border-destructive/30 bg-destructive/5 text-destructive" },
};

const TransactionStatusBanner: React.FC = () => {
  const { txResult, reset } = useTransaction();
  const cfg = statusConfig[txResult.status];

  if (!cfg) return null;

  const spinning = ["submitting", "signing", "confirming"].includes(txResult.status);
  const Icon = cfg.icon;

  return (
    <div className={`relative flex items-start gap-3 rounded-lg border p-4 text-sm ${cfg.style}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${spinning ? "animate-spin" : ""}`} />
      <div className="flex-1 space-y-1">
        <p className="font-medium">{txResult.status === "error" ? txResult.error : cfg.label}</p>
        {txResult.signature && (
          <a
            href={`https://explorer.solana.com/tx/${txResult.signature}?cluster=devnet`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
          >
            View on Solana Explorer
          </a>
        )}
      </div>
      {(txResult.status === "success" || txResult.status === "error") && (
        <button onClick={reset} className="shrink-0 rounded p-1 transition-colors hover:bg-secondary" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default TransactionStatusBanner;
