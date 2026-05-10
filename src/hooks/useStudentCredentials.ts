import { useState, useEffect, useCallback, useRef } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import type { VerifiedCredential } from "@/lib/verificationApi";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const CACHE_TTL_MS = 60_000; // 1 minute cache

interface CacheEntry {
  data: VerifiedCredential[];
  timestamp: number;
}

/** Global in-memory cache keyed by wallet address. */
const cache = new Map<string, CacheEntry>();

export type FetchPhase = "idle" | "loading" | "success" | "error";

export interface UseStudentCredentialsReturn {
  credentials: VerifiedCredential[];
  phase: FetchPhase;
  error: string | null;
  /** Force re-fetch, bypassing cache */
  refetch: () => void;
}

/**
 * Hook that fetches all EduVerse credential NFTs for the connected wallet.
 * Results are cached in memory for 1 minute to avoid redundant network calls.
 */
export function useStudentCredentials(): UseStudentCredentialsReturn {
  const { publicKey, connected } = useWallet();
  const [credentials, setCredentials] = useState<VerifiedCredential[]>([]);
  const [phase, setPhase] = useState<FetchPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const walletAddress = connected && publicKey ? publicKey.toBase58() : null;

  const fetchCredentials = useCallback(
    async (bypassCache = false) => {
      if (!walletAddress) {
        setCredentials([]);
        setPhase("idle");
        return;
      }

      // Check cache
      if (!bypassCache) {
        const cached = cache.get(walletAddress);
        if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
          setCredentials(cached.data);
          setPhase("success");
          return;
        }
      }

      // Abort previous in-flight request
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setPhase("loading");
      setError(null);

      try {
        const res = await fetch(`${API_BASE}/api/credentials/student-credentials/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallet: walletAddress }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.detail ?? body.error ?? `Failed to fetch credentials (${res.status})`);
        }

        const data = await res.json();
        const list: VerifiedCredential[] = data.credentials ?? [];

        // Update cache
        cache.set(walletAddress, { data: list, timestamp: Date.now() });

        setCredentials(list);
        setPhase("success");
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Failed to load credentials";
        setError(message);
        setPhase("error");
      }
    },
    [walletAddress],
  );

  // Auto-fetch when wallet changes
  useEffect(() => {
    fetchCredentials();
    return () => abortRef.current?.abort();
  }, [fetchCredentials]);

  const refetch = useCallback(() => fetchCredentials(true), [fetchCredentials]);

  return { credentials, phase, error, refetch };
}
