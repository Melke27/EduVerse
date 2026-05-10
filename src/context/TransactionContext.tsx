import React, { createContext, useContext, useState, useCallback } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";

/* ────────────────────────────────────────────
   Types
   ──────────────────────────────────────────── */

export type TxStatus = "idle" | "submitting" | "signing" | "confirming" | "success" | "error";

interface TxResult {
  signature: string | null;
  status: TxStatus;
  error: string | null;
}

interface TransactionContextValue {
  /** Current transaction lifecycle state */
  txResult: TxResult;
  /** True while any async step is in-flight */
  isBusy: boolean;
  /** Reset state back to idle */
  reset: () => void;
  /**
   * Send form data to the Django backend, receive a partially-signed
   * transaction, sign it with the connected wallet, and broadcast.
   *
   * @param endpoint  Django API path, e.g. "/api/credentials/initialize-institution/"
   * @param payload   JSON body sent to Django
   */
  submitAndSign: (endpoint: string, payload: Record<string, unknown>) => Promise<boolean>;
}

const INITIAL: TxResult = { signature: null, status: "idle", error: null };

const TransactionContext = createContext<TransactionContextValue | undefined>(undefined);

/* ────────────────────────────────────────────
   Provider
   ──────────────────────────────────────────── */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export const TransactionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { connection } = useConnection();
  const { publicKey, signTransaction, connected } = useWallet();
  const [txResult, setTxResult] = useState<TxResult>(INITIAL);

  const isBusy = ["submitting", "signing", "confirming"].includes(txResult.status);

  const reset = useCallback(() => setTxResult(INITIAL), []);

  const submitAndSign = useCallback(
    async (endpoint: string, payload: Record<string, unknown>): Promise<boolean> => {
      try {
        /* ── Pre-checks ── */
        if (!connected || !publicKey || !signTransaction) {
          setTxResult({ signature: null, status: "error", error: "Wallet not connected. Please connect your wallet first." });
          return false;
        }

        /* ── Step 1: POST to Django backend ── */
        setTxResult({ signature: null, status: "submitting", error: null });

        const res = await fetch(`${API_BASE}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, payer: publicKey.toBase58() }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.detail ?? body.error ?? `Backend responded with ${res.status}`);
        }

        const { transaction: txBase64 } = await res.json();

        if (!txBase64) throw new Error("Backend did not return a transaction.");

        /* ── Step 2: Deserialise & sign ── */
        setTxResult({ signature: null, status: "signing", error: null });

        const txBuffer = Buffer.from(txBase64, "base64");
        const tx = Transaction.from(txBuffer);
        const signed = await signTransaction(tx);

        /* ── Step 3: Send & confirm ── */
        setTxResult({ signature: null, status: "confirming", error: null });

        const signature = await connection.sendRawTransaction(signed.serialize());
        await connection.confirmTransaction(signature, "confirmed");

        setTxResult({ signature, status: "success", error: null });
        return true;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Transaction failed";
        setTxResult({ signature: null, status: "error", error: message });
        return false;
      }
    },
    [connected, publicKey, signTransaction, connection],
  );

  return (
    <TransactionContext.Provider value={{ txResult, isBusy, reset, submitAndSign }}>
      {children}
    </TransactionContext.Provider>
  );
};

/* ────────────────────────────────────────────
   Hook
   ──────────────────────────────────────────── */

export function useTransaction() {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error("useTransaction must be used within <TransactionProvider>");
  return ctx;
}
