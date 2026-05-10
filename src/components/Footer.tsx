import React from "react";
import { GraduationCap } from "lucide-react";

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="container py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          <span className="text-sm font-semibold text-foreground">
            Edu<span className="text-primary">Verse</span>
          </span>
        </div>

        {/* Links */}
        <nav className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
          <a href="#" className="transition-colors hover:text-primary">About</a>
          <a href="#" className="transition-colors hover:text-primary">Docs</a>
          <a href="#" className="transition-colors hover:text-primary">GitHub</a>
          <a href="#" className="transition-colors hover:text-primary">Support</a>
        </nav>

        {/* Badge */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-block h-2 w-2 rounded-full bg-primary animate-glow-pulse" />
          Solana Devnet
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container py-4 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} EduVerse. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
