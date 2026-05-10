/**
 * Verification API helper — calls the Django backend to look up
 * credentials by wallet address or NFT mint address.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

/* ── Types ── */

export interface CredentialAttribute {
  trait_type: string;
  value: string;
}

export interface VerifiedCredential {
  /** On-chain mint address of the credential NFT */
  mint_address: string;
  /** Credential / certificate name */
  name: string;
  /** Issuing institution */
  issuer: string;
  /** Student wallet that holds the credential */
  student_wallet: string;
  /** Course or programme name */
  course_name: string;
  /** Grade achieved */
  grade: string;
  /** Date the credential was issued (ISO string) */
  issue_date: string;
  /** Optional description */
  description: string;
  /** On-chain attributes array */
  attributes: CredentialAttribute[];
  /** HTTPS gateway URL for the certificate image */
  certificate_image_url: string;
  /** IPFS URI for the full metadata JSON */
  metadata_uri: string;
  /** Whether the credential passed on-chain verification */
  is_verified: boolean;
}

export interface VerificationResponse {
  /** True when the query returned at least one result */
  found: boolean;
  /** Array of credentials (may be >1 when searching by wallet) */
  credentials: VerifiedCredential[];
  /** Human-readable error when something goes wrong */
  error?: string;
}

/* ── Fetcher ── */

export async function fetchVerification(query: string): Promise<VerificationResponse> {
  const res = await fetch(`${API_BASE}/api/credentials/verify/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? body.error ?? `Verification failed (${res.status})`);
  }

  return res.json();
}
