import React, { useState } from "react";
import { ExternalLink, Copy, Check, GraduationCap, Calendar, Award, User, Building2 } from "lucide-react";
import type { VerifiedCredential } from "@/lib/verificationApi";
import VerificationBadge from "./VerificationBadge";

interface CredentialCardProps {
  credential: VerifiedCredential;
}

const CredentialCard: React.FC<CredentialCardProps> = ({ credential }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const truncate = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  /** Convert ipfs:// URIs to an HTTPS gateway link */
  const ipfsGateway = (uri: string) => {
    if (uri.startsWith("ipfs://")) return uri.replace("ipfs://", "https://nftstorage.link/ipfs/");
    return uri;
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)] transition-all hover:border-primary/20">
      {/* ── Top: image + badge ── */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary">
        {credential.certificate_image_url ? (
          <img
            src={credential.certificate_image_url}
            alt={`${credential.name} certificate`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <GraduationCap className="h-12 w-12 opacity-30" />
          </div>
        )}
        {/* floating badge */}
        <div className="absolute right-3 top-3">
          <VerificationBadge verified={credential.is_verified} />
        </div>
      </div>

      {/* ── Body ── */}
      <div className="space-y-5 p-6">
        {/* Title */}
        <div>
          <h3 className="text-lg font-bold text-foreground">{credential.name}</h3>
          {credential.description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{credential.description}</p>
          )}
        </div>

        {/* Meta grid */}
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <MetaRow icon={Building2} label="Issuer" value={credential.issuer} />
          <MetaRow icon={User} label="Student" value={truncate(credential.student_wallet)}>
            <CopyBtn text={credential.student_wallet} label="student" copied={copied} onCopy={copy} />
          </MetaRow>
          <MetaRow icon={Award} label="Grade" value={credential.grade} />
          <MetaRow icon={Calendar} label="Issued" value={credential.issue_date} />
          <MetaRow icon={GraduationCap} label="Course" value={credential.course_name} className="sm:col-span-2" />
        </div>

        {/* Attributes */}
        {credential.attributes.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Attributes</p>
            <div className="flex flex-wrap gap-2">
              {credential.attributes.map((attr) => (
                <span
                  key={attr.trait_type}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
                >
                  <span className="font-medium text-foreground">{attr.trait_type}:</span> {attr.value}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer links */}
        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          {/* Mint address */}
          <button
            onClick={() => copy(credential.mint_address, "mint")}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1.5 text-xs text-secondary-foreground transition-colors hover:bg-muted"
          >
            {copied === "mint" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            {truncate(credential.mint_address)}
          </button>

          {/* Explorer */}
          <a
            href={`https://explorer.solana.com/address/${credential.mint_address}?cluster=devnet`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-primary transition-colors hover:text-primary/80"
          >
            <ExternalLink className="h-3 w-3" />
            Solana Explorer
          </a>

          {/* Metadata IPFS */}
          {credential.metadata_uri && (
            <a
              href={ipfsGateway(credential.metadata_uri)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary transition-colors hover:text-primary/80"
            >
              <ExternalLink className="h-3 w-3" />
              IPFS Metadata
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default CredentialCard;

/* ──────────────────────────────────────── */
/*  Small helper components (same file)     */
/* ──────────────────────────────────────── */

function MetaRow({
  icon: Icon,
  label,
  value,
  className,
  children,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`flex items-start gap-2 ${className ?? ""}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium text-foreground">{value}</p>
      </div>
      {children}
    </div>
  );
}

function CopyBtn({
  text,
  label,
  copied,
  onCopy,
}: {
  text: string;
  label: string;
  copied: string | null;
  onCopy: (t: string, l: string) => void;
}) {
  return (
    <button
      onClick={() => onCopy(text, label)}
      className="ml-auto mt-0.5 shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
      aria-label={`Copy ${label}`}
    >
      {copied === label ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}
