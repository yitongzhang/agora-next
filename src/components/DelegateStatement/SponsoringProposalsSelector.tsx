import { type UseFormReturn, useWatch } from "react-hook-form";
import { type DelegateStatementFormValues } from "./CurrentDelegateStatement";
import { Label } from "@/components/ui/label";

interface SponsoringProposalsSelectorProps {
  form: UseFormReturn<DelegateStatementFormValues>;
}

export default function SponsoringProposalsSelector({
  form,
}: SponsoringProposalsSelectorProps) {
  const openToSponsoring = useWatch({
    control: form.control,
    name: "openToSponsoringProposals",
  });

  const handleChange = (value: "yes" | "no" | null) => {
    form.setValue("openToSponsoringProposals", value);
  };

  return (
    <div className="flex flex-col">
      <h4 className="font-semibold text-xs mb-2 text-secondary">
        Open to sponsoring proposals
      </h4>
      <p className="text-sm text-tertiary mb-3">
        Are you open to sponsoring proposals from community members who need a
        delegate to submit their proposal on-chain?
      </p>
      <div className="flex flex-row gap-4">
        <Label
          className={`flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg border ${
            openToSponsoring === "yes"
              ? "border-primary bg-wash"
              : "border-line"
          }`}
        >
          <input
            type="radio"
            name="openToSponsoringProposals"
            checked={openToSponsoring === "yes"}
            onChange={() => handleChange("yes")}
            className="accent-primary"
          />
          <span className="text-sm font-medium text-primary">Yes</span>
        </Label>
        <Label
          className={`flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg border ${
            openToSponsoring === "no"
              ? "border-primary bg-wash"
              : "border-line"
          }`}
        >
          <input
            type="radio"
            name="openToSponsoringProposals"
            checked={openToSponsoring === "no"}
            onChange={() => handleChange("no")}
            className="accent-primary"
          />
          <span className="text-sm font-medium text-primary">No</span>
        </Label>
      </div>
    </div>
  );
}
