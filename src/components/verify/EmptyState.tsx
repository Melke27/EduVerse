import React from "react";
import { SearchX, ShieldQuestion } from "lucide-react";

interface EmptyStateProps {
  variant: "initial" | "not-found";
}

const EmptyState: React.FC<EmptyStateProps> = ({ variant }) => {
  if (variant === "initial") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldQuestion className="h-8 w-8" />
        </div>
        <h3 className="mb-1 text-lg font-semibold text-foreground">Verify a Credential</h3>
        <p className="text-sm text-muted-foreground">
          Enter a student's Solana wallet address or an NFT mint address above to check the authenticity of their
          academic credentials.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <SearchX className="h-8 w-8" />
      </div>
      <h3 className="mb-1 text-lg font-semibold text-foreground">No Credentials Found</h3>
      <p className="text-sm text-muted-foreground">
        We could not find any EduVerse credentials for this address. Double-check the address and try again.
      </p>
    </div>
  );
};

export default EmptyState;
