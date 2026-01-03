"use client";

import { Control, Controller, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ProposalVotingType,
  CreateProposalFormData,
  ProposalTypeConfig,
} from "../types";

interface ProposalTypeSelectorProps {
  control: Control<CreateProposalFormData>;
  validProposalTypes: ProposalTypeConfig[];
  selectedProposalType?: ProposalTypeConfig;
}

const votingTypeDescriptions: Record<ProposalVotingType, string> = {
  [ProposalVotingType.BASIC]:
    "Voters vote for, against, or abstain. The proposal passes if it exceeds quorum and approval threshold.",
  [ProposalVotingType.APPROVAL]:
    "Voters choose among multiple options. Winning options are determined by the approval criteria.",
  [ProposalVotingType.OPTIMISTIC]:
    "The proposal automatically passes unless 12% vote against. Used for social signaling only.",
};

export default function ProposalTypeSelector({
  control,
  validProposalTypes,
  selectedProposalType,
}: ProposalTypeSelectorProps) {
  const { setValue } = useFormContext<CreateProposalFormData>();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-primary mb-4">
          Proposal Type
        </h3>

        {/* Voting Module Type */}
        <div className="mb-6">
          <Label className="text-sm font-medium text-secondary mb-2 block">
            Voting Module
          </Label>
          <Controller
            name="votingType"
            control={control}
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {Object.values(ProposalVotingType).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => field.onChange(type)}
                    className={`px-4 py-2 rounded-lg border transition-all ${
                      field.value === type
                        ? "border-brandPrimary bg-brandPrimary/10 text-brandPrimary font-medium"
                        : "border-line bg-wash text-secondary hover:border-tertiary"
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            )}
          />
          <Controller
            name="votingType"
            control={control}
            render={({ field }) => (
              <p className="text-sm text-tertiary mt-2">
                {votingTypeDescriptions[field.value]}
              </p>
            )}
          />
        </div>

        {/* Proposal Config Type */}
        {validProposalTypes.length > 0 && (
          <div>
            <Label className="text-sm font-medium text-secondary mb-2 block">
              Proposal Configuration
            </Label>
            <Controller
              name="proposalTypeId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value?.toString()}
                  onValueChange={(value) => field.onChange(parseInt(value))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select proposal type" />
                  </SelectTrigger>
                  <SelectContent>
                    {validProposalTypes.map((type) => (
                      <SelectItem
                        key={type.proposal_type_id}
                        value={type.proposal_type_id.toString()}
                      >
                        {type.name} ({type.quorum / 100}% Quorum,{" "}
                        {type.approval_threshold / 100}% Approval)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {selectedProposalType && (
              <p className="text-sm text-tertiary mt-2">
                {selectedProposalType.description}
              </p>
            )}
          </div>
        )}

        {validProposalTypes.length === 0 && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              No proposal types available for this voting module. Please contact
              the DAO administrator.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
