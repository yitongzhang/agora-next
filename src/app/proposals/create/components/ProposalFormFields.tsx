"use client";

import { Control, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CreateProposalFormData } from "../types";

interface ProposalFormFieldsProps {
  control: Control<CreateProposalFormData>;
}

export default function ProposalFormFields({
  control,
}: ProposalFormFieldsProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-primary">Proposal Details</h3>

      {/* Title */}
      <div>
        <Label
          htmlFor="title"
          className="text-sm font-medium text-secondary mb-2 block"
        >
          Title <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="title"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                id="title"
                placeholder="Enter a clear, descriptive title for your proposal"
                className={error ? "border-red-500" : ""}
              />
              {error && (
                <p className="text-sm text-red-500 mt-1">{error.message}</p>
              )}
            </>
          )}
        />
      </div>

      {/* Description */}
      <div>
        <Label
          htmlFor="description"
          className="text-sm font-medium text-secondary mb-2 block"
        >
          Description <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="description"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <>
              <Textarea
                {...field}
                id="description"
                placeholder="Provide a detailed description of your proposal. Markdown is supported."
                className={`min-h-[200px] ${error ? "border-red-500" : ""}`}
              />
              {error && (
                <p className="text-sm text-red-500 mt-1">{error.message}</p>
              )}
              <p className="text-xs text-tertiary mt-2">
                Tip: Use Markdown formatting for headings, lists, and links.
              </p>
            </>
          )}
        />
      </div>
    </div>
  );
}
