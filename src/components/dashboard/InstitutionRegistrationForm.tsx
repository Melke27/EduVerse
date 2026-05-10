import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useWallet } from "@solana/wallet-adapter-react";
import { Building2, Send } from "lucide-react";
import { useTransaction } from "@/context/TransactionContext";
import FormField from "./FormField";
import TransactionStatusBanner from "./TransactionStatusBanner";

/* ── Validation schema ── */
const schema = z.object({
  institutionName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(64, "Name must be under 64 characters"),
  symbol: z
    .string()
    .min(1, "Symbol is required")
    .max(10, "Symbol must be under 10 characters")
    .regex(/^[A-Z0-9]+$/, "Symbol must be uppercase letters/numbers only"),
});

type FormValues = z.infer<typeof schema>;

const InstitutionRegistrationForm: React.FC = () => {
  const { connected } = useWallet();
  const { submitAndSign, isBusy, reset } = useTransaction();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { institutionName: "", symbol: "" },
  });

  const onSubmit = async (data: FormValues) => {
    reset();
    const success = await submitAndSign("/api/credentials/initialize-institution/", {
      institution_name: data.institutionName,
      symbol: data.symbol,
    });
    if (success) resetForm();
  };

  return (
    <div className="rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">Register Institution</h2>
          <p className="text-xs text-muted-foreground">Create an on-chain institution account</p>
        </div>
      </div>

      {/* Body */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6">
        <TransactionStatusBanner />

        <FormField label="Institution Name" htmlFor="institutionName" error={errors.institutionName?.message}>
          <input
            id="institutionName"
            {...register("institutionName")}
            placeholder="e.g. Stanford University"
            disabled={isBusy}
            className="flex h-10 w-full rounded-md border border-input bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-50"
          />
        </FormField>

        <FormField label="Symbol" htmlFor="symbol" error={errors.symbol?.message}>
          <input
            id="symbol"
            {...register("symbol")}
            placeholder="e.g. STAN"
            disabled={isBusy}
            className="flex h-10 w-full rounded-md border border-input bg-secondary px-3 text-sm text-foreground uppercase placeholder:text-muted-foreground placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-50"
          />
        </FormField>

        <button
          type="submit"
          disabled={!connected || isBusy}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[var(--shadow-glow)] disabled:pointer-events-none disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isBusy ? "Processing..." : "Initialize Institution"}
        </button>

        {!connected && (
          <p className="text-center text-xs text-muted-foreground">Connect your wallet to register an institution.</p>
        )}
      </form>
    </div>
  );
};

export default InstitutionRegistrationForm;
