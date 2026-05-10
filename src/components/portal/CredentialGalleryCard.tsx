import React from "react";
import { GraduationCap, Building2 } from "lucide-react";
import type { VerifiedCredential } from "@/lib/verificationApi";

interface CredentialGalleryCardProps {
  credential: VerifiedCredential;
  onClick: () => void;
}

const CredentialGalleryCard: React.FC<CredentialGalleryCardProps> = ({ credential, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full overflow-hidden rounded-xl border border-border bg-card text-left shadow-[var(--shadow-card)] transition-all hover:border-primary/30 hover:shadow-[var(--shadow-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
        {credential.certificate_image_url ? (
          <img
            src={credential.certificate_image_url}
            alt={credential.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <GraduationCap className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}
        {/* Verified dot */}
        {credential.is_verified && (
          <span className="absolute left-3 top-3 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
        )}
      </div>

      {/* Info */}
      <div className="space-y-1.5 p-4">
        <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
          {credential.name}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{credential.issuer}</span>
        </div>
      </div>
    </button>
  );
};

export default CredentialGalleryCard;
