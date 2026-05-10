import React, { useState } from "react";
import { Search, Loader2 } from "lucide-react";

interface VerificationSearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const VerificationSearchBar: React.FC<VerificationSearchBarProps> = ({ onSearch, isLoading }) => {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed.length > 0) onSearch(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="relative mx-auto w-full max-w-2xl">
      {/* Outer glow ring */}
      <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-primary/20 via-primary/5 to-primary/20 blur-sm" />

      <div className="relative flex items-center rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
        <Search className="ml-4 h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter wallet address or NFT mint address..."
          disabled={isLoading}
          className="h-12 flex-1 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50 sm:h-14 sm:text-base"
        />
        <button
          type="submit"
          disabled={isLoading || value.trim().length === 0}
          className="mr-2 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[var(--shadow-glow)] disabled:pointer-events-none disabled:opacity-40 sm:h-10 sm:px-5"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="hidden sm:inline">{isLoading ? "Searching..." : "Verify"}</span>
        </button>
      </div>
    </form>
  );
};

export default VerificationSearchBar;
