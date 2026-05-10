import React from "react";
import {
  X,
  ExternalLink,
  GraduationCap,
  Building2,
  Calendar,
  Award,
  User,
  Copy,
  Check,
} from "lucide-react";
import type { VerifiedCredential } from "@/lib/verificationApi";
import VerificationBadge from "@/components/verify/VerificationBadge";
import ShareCredential from "./ShareCredential";

interface CredentialDetailModalProps {
  credential: VerifiedCredential;
  onClose: () => void;
}

const CredentialDetailModal: React.FC<CredentialDetailModalProps> = ({ credential, onClose }) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const truncate = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const ipfsGateway = (uri: string) =>
    uri.startsWith("ipfs://") ? uri.replace("ipfs://", "https://nftstorage.link/ipfs/") : uri;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col border-l border-border bg-card shadow-2xl sm:max-w-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">Credential Details</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Image */}
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-secondary">
            {credential.certificate_image_url ? (
              <img
                src={credential.certificate_image_url}
                alt={credential.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <GraduationCap className="h-12 w-12 text-muted-foreground/30" />
              </div>
            )}
          </div>

          {/* Title + badge */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-foreground">{credential.name}</h3>
              {credential.description && (
                <p className="mt-1 text-sm text-muted-foreground">{credential.description}</p>
              )}
            </div>
            <VerificationBadge verified={credential.is_verified} />
          </div>

          {/* Metadata grid */}
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <MetaItem icon={Building2} label="Issuer" value={credential.issuer} />
            <MetaItem icon={User} label="Student">
              <span className="font-mono text-xs">{truncate(credential.student_wallet)}</span>
              <CopyInline text={credential.student_wallet} label="student" copied={copied} onCopy={copy} />
            </MetaItem>
            <MetaItem icon={GraduationCap} label="Course" value={credential.course_name} />
            <MetaItem icon={Award} label="Grade" value={credential.grade} />
            <MetaItem icon={Calendar} label="Issue Date" value={credential.issue_date} />
          </div>

          {/* Attributes */}
          {credential.attributes.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                On-Chain Attributes
              </p>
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

          {/* Links */}
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://explorer.solana.com/address/${credential.mint_address}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary transition-colors hover:text-primary/80"
            >
              <ExternalLink className="h-3 w-3" /> Solana Explorer
            </a>
            {credential.metadata_uri && (
              <a
                href={ipfsGateway(credential.metadata_uri)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-primary transition-colors hover:text-primary/80"
              >
                <ExternalLink className="h-3 w-3" /> IPFS Metadata
              </a>
            )}
          </div>

          {/* Share */}
          <div className="border-t border-border pt-5">
            <ShareCredential mintAddress={credential.mint_address} name={credential.name} />
          </div>
        </div>
      </div>
    </>
  );
};

export default CredentialDetailModal;

/* ───── Local helper components ───── */

function MetaItem({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: React.ElementType;
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        {value ? <p className="font-medium text-foreground">{value}</p> : <div className="flex items-center gap-1">{children}</div>}
      </div>
    </div>
  );
}

function CopyInline({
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
      className="ml-1 shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
      aria-label={`Copy ${label}`}
    >
      {copied === label ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}
