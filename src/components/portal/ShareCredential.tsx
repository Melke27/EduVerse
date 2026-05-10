import React, { useState } from "react";
import { Copy, Check, ExternalLink, Share2, Link as LinkIcon } from "lucide-react";

interface ShareCredentialProps {
  mintAddress: string;
  name: string;
}

const ShareCredential: React.FC<ShareCredentialProps> = ({ mintAddress, name }) => {
  const [copied, setCopied] = useState(false);

  const verifyUrl = `${window.location.origin}/verify?q=${mintAddress}`;

  const copyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `I earned "${name}" — verified on-chain by EduVerse!`,
  )}&url=${encodeURIComponent(verifyUrl)}`;

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`;

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <Share2 className="mr-1 inline-block h-3 w-3" />
        Share
      </p>

      {/* Copy verification link */}
      <button
        onClick={copyLink}
        className="flex w-full items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-secondary-foreground transition-colors hover:bg-muted"
      >
        <LinkIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate text-left font-mono text-xs">{verifyUrl}</span>
        {copied ? (
          <Check className="h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <Copy className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
      </button>

      {/* Social links */}
      <div className="flex gap-2">
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary text-xs font-medium text-secondary-foreground transition-colors hover:bg-muted"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Twitter
        </a>
        <a
          href={linkedInUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary text-xs font-medium text-secondary-foreground transition-colors hover:bg-muted"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          LinkedIn
        </a>
      </div>
    </div>
  );
};

export default ShareCredential;
