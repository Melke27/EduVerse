import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useWallet } from "@solana/wallet-adapter-react";
import { Award, Upload, Send, X } from "lucide-react";
import { useTransaction } from "@/context/TransactionContext";
import FormField from "./FormField";
import TransactionStatusBanner from "./TransactionStatusBanner";

/* ── Validation schema ── */
const schema = z.object({
  studentWallet: z
    .string()
    .min(32, "Invalid Solana address")
    .max(44, "Invalid Solana address")
    .regex(/^[1-9A-HJ-NP-Za-km-z]+$/, "Invalid base58 address"),
  courseName: z
    .string()
    .min(2, "Course name is required")
    .max(128, "Course name too long"),
  grade: z
    .string()
    .min(1, "Grade is required")
    .max(10, "Grade too long"),
  issueDate: z
    .string()
    .min(1, "Date is required"),
  description: z
    .string()
    .max(256, "Description too long")
    .optional(),
});

type FormValues = z.infer<typeof schema>;

const CredentialIssuanceForm: React.FC = () => {
  const { connected } = useWallet();
  const { submitAndSign, isBusy, reset } = useTransaction();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentWallet: "",
      courseName: "",
      grade: "",
      issueDate: new Date().toISOString().split("T")[0],
      description: "",
    },
  });

  /* ── File helpers ── */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setFileBase64(result.split(",")[1] ?? result);
    };
    reader.readAsDataURL(file);
  };

  const clearFile = () => {
    setFileName(null);
    setFileBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  /* ── Submit ── */
  const onSubmit = async (data: FormValues) => {
    reset();
    const success = await submitAndSign("/api/credentials/issue-credential/", {
      student_wallet: data.studentWallet,
      course_name: data.courseName,
      grade: data.grade,
      issue_date: data.issueDate,
      description: data.description ?? "",
      certificate_image: fileBase64 ?? "",
    });
    if (success) {
      resetForm();
      clearFile();
    }
  };

  const inputClass =
    "flex h-10 w-full rounded-md border border-input bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-50";

  return (
    <div className="rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Award className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">Issue Credential</h2>
          <p className="text-xs text-muted-foreground">Mint an on-chain certificate to a student</p>
        </div>
      </div>

      {/* Body */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6">
        <TransactionStatusBanner />

        {/* Student wallet */}
        <FormField label="Student Wallet Address" htmlFor="studentWallet" error={errors.studentWallet?.message}>
          <input
            id="studentWallet"
            {...register("studentWallet")}
            placeholder="e.g. 9PJ8I...3555"
            disabled={isBusy}
            className={inputClass}
          />
        </FormField>

        {/* Course + Grade row */}
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Course Name" htmlFor="courseName" error={errors.courseName?.message}>
            <input
              id="courseName"
              {...register("courseName")}
              placeholder="e.g. Computer Science 101"
              disabled={isBusy}
              className={inputClass}
            />
          </FormField>
          <FormField label="Grade" htmlFor="grade" error={errors.grade?.message}>
            <input
              id="grade"
              {...register("grade")}
              placeholder="e.g. A+"
              disabled={isBusy}
              className={inputClass}
            />
          </FormField>
        </div>

        {/* Date */}
        <FormField label="Issue Date" htmlFor="issueDate" error={errors.issueDate?.message}>
          <input
            id="issueDate"
            type="date"
            {...register("issueDate")}
            disabled={isBusy}
            className={inputClass}
          />
        </FormField>

        {/* Description */}
        <FormField label="Description (optional)" htmlFor="description" error={errors.description?.message}>
          <textarea
            id="description"
            {...register("description")}
            rows={3}
            placeholder="Additional notes about this credential..."
            disabled={isBusy}
            className="flex w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-50 resize-none"
          />
        </FormField>

        {/* Certificate image upload */}
        <FormField label="Certificate Image" htmlFor="certificateImage">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              Choose file
            </button>
            {fileName && (
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                {fileName}
                <button type="button" onClick={clearFile} className="text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            <input
              ref={fileInputRef}
              id="certificateImage"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </FormField>

        {/* Submit */}
        <button
          type="submit"
          disabled={!connected || isBusy}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[var(--shadow-glow)] disabled:pointer-events-none disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isBusy ? "Processing..." : "Issue Credential"}
        </button>

        {!connected && (
          <p className="text-center text-xs text-muted-foreground">Connect your wallet to issue credentials.</p>
        )}
      </form>
    </div>
  );
};

export default CredentialIssuanceForm;
