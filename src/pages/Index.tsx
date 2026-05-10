import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { BookOpen, Shield, Zap } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "On-Chain Credentials",
    description: "Issue and verify academic credentials stored permanently on Solana.",
  },
  {
    icon: Shield,
    title: "Tamper-Proof Records",
    description: "Blockchain-backed certificates that cannot be forged or altered.",
  },
  {
    icon: Zap,
    title: "Instant Verification",
    description: "Employers and institutions can verify credentials in seconds.",
  },
];

const Index: React.FC = () => {
  const { connected, publicKey } = useWallet();

  return (
    <div className="relative">
      {/* Glow backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-glow)" }}
      />

      {/* Hero */}
      <section className="relative container flex flex-col items-center justify-center gap-6 py-24 text-center md:py-32">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-glow-pulse" />
          Powered by Solana Devnet
        </span>

        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
          The Future of{" "}
          <span className="text-primary">Academic Credentials</span>
        </h1>

        <p className="max-w-lg text-base text-muted-foreground md:text-lg">
          EduVerse brings verifiable, on-chain academic credentials to students, universities, and employers worldwide.
        </p>

        {connected && publicKey && (
          <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2 text-sm text-secondary-foreground">
            <span className="h-2 w-2 rounded-full bg-primary" />
            {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="container pb-24">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-[var(--shadow-glow)]"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 text-base font-semibold text-foreground">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Index;
