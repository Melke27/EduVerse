import React from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";

interface VerificationBadgeProps {
  verified: boolean;
}

const VerificationBadge: React.FC<VerificationBadgeProps> = ({ verified }) => {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
        <ShieldCheck className="h-3.5 w-3.5" />
        Verified by EduVerse
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
      <ShieldAlert className="h-3.5 w-3.5" />
      Invalid Credential
    </span>
  );
};

export default VerificationBadge;
