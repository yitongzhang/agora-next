"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useAccount, useBlockNumber } from "wagmi";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Tenant from "@/lib/tenant/tenant";
import { useManager } from "@/hooks/useManager";
import { useGetVotes } from "@/hooks/useGetVotes";
import { useProposalThreshold } from "@/hooks/useProposalThreshold";
import { UpdatedButton } from "@/components/Button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ProposalVotingType,
  CreateProposalFormData,
  createProposalSchema,
  ProposalTypeConfig,
} from "../types";
import { PLMConfig, ProposalGatingType } from "@/app/proposals/draft/types";
import ProposalTypeSelector from "./ProposalTypeSelector";
import ProposalFormFields from "./ProposalFormFields";
import BasicTransactionsForm from "./BasicTransactionsForm";
import ApprovalProposalFormSection from "./ApprovalProposalFormSection";
import SubmitProposalButton from "./SubmitProposalButton";
import { CheckIcon, XMarkIcon } from "@heroicons/react/20/solid";

interface CreateProposalClientProps {
  proposalTypes: ProposalTypeConfig[];
}

export default function CreateProposalClient({
  proposalTypes,
}: CreateProposalClientProps) {
  const { address } = useAccount();
  const router = useRouter();
  const { ui, contracts } = Tenant.current();
  const plmToggle = ui.toggle("proposal-lifecycle");
  const gatingType = (plmToggle?.config as PLMConfig)?.gatingType;

  const { data: blockNumber } = useBlockNumber({
    chainId: ui.toggle("use-l1-block-number")?.enabled
      ? contracts.chainForTime?.id
      : undefined,
  });

  const { data: threshold } = useProposalThreshold();
  const { data: manager } = useManager();

  const [lastValidVotes, setLastValidVotes] = useState<bigint | undefined>(
    undefined
  );

  const { data: accountVotes } = useGetVotes({
    address: address as `0x${string}`,
    blockNumber: blockNumber ? blockNumber - BigInt(1) : BigInt(0),
    enabled: !!address,
  });

  useEffect(() => {
    if (accountVotes !== undefined) {
      setLastValidVotes(accountVotes);
    }
  }, [accountVotes]);

  const stableAccountVotes =
    accountVotes !== undefined ? accountVotes : lastValidVotes;

  const canCreateProposal = useMemo(() => {
    if (!address) return false;

    switch (gatingType) {
      case ProposalGatingType.MANAGER:
        return manager === address;
      case ProposalGatingType.TOKEN_THRESHOLD:
        return stableAccountVotes !== undefined && threshold !== undefined
          ? stableAccountVotes >= threshold
          : false;
      case ProposalGatingType.GOVERNOR_V1:
        return (
          manager === address ||
          (stableAccountVotes !== undefined && threshold !== undefined
            ? stableAccountVotes >= threshold
            : false)
        );
      default:
        return false;
    }
  }, [gatingType, manager, address, stableAccountVotes, threshold]);

  const form = useForm<CreateProposalFormData>({
    resolver: zodResolver(createProposalSchema),
    defaultValues: {
      votingType: ProposalVotingType.BASIC,
      title: "",
      description: "",
      transactions: [],
      approvalOptions: [],
    },
  });

  const votingType = form.watch("votingType");

  const validProposalTypes = useMemo(() => {
    const getModuleAddress = (type: ProposalVotingType): string | null => {
      const proposalTypesConfig = (plmToggle?.config as PLMConfig)
        ?.proposalTypes;
      if (!proposalTypesConfig) return null;

      const typeConfig = proposalTypesConfig.find((pt) => pt?.type === type);
      if (!typeConfig) return null;

      const tenant = Tenant.current();
      return tenant.isProd
        ? typeConfig.prodAddress?.toLowerCase()
        : typeConfig.testnetAddress?.toLowerCase();
    };

    const optimisticModuleAddress = getModuleAddress(
      ProposalVotingType.OPTIMISTIC as unknown as ProposalVotingType
    );
    const approvalModuleAddress = getModuleAddress(
      ProposalVotingType.APPROVAL as unknown as ProposalVotingType
    );

    switch (votingType) {
      case ProposalVotingType.APPROVAL:
        return proposalTypes.filter((type) => {
          return (
            (type.module &&
              type.module.toLowerCase() === approvalModuleAddress) ||
            type.name.toLowerCase().includes("approval")
          );
        });

      case ProposalVotingType.OPTIMISTIC:
        return proposalTypes.filter((type) => {
          return (
            (type.module &&
              type.module.toLowerCase() === optimisticModuleAddress) ||
            type.name.toLowerCase().includes("optimistic")
          );
        });

      case ProposalVotingType.BASIC:
      default:
        return proposalTypes.filter((type) => {
          return (
            (!type.module ||
              type.module?.toLowerCase() !== approvalModuleAddress) &&
            (!type.module ||
              type.module?.toLowerCase() !== optimisticModuleAddress) &&
            !type.name.toLowerCase().includes("approval") &&
            !type.name.toLowerCase().includes("optimistic")
          );
        });
    }
  }, [votingType, proposalTypes, plmToggle?.config]);

  useEffect(() => {
    if (validProposalTypes.length > 0) {
      form.setValue("proposalTypeId", validProposalTypes[0].proposal_type_id);
    }
  }, [validProposalTypes, form]);

  const selectedProposalType = useMemo(() => {
    const typeId = form.watch("proposalTypeId");
    return validProposalTypes.find((t) => t.proposal_type_id === typeId);
  }, [form.watch("proposalTypeId"), validProposalTypes]);

  const isManager = manager === address;

  const getAuthorizationMessage = useCallback(() => {
    if (!address) {
      return {
        canCreate: false,
        message: "Connect wallet to create proposal",
        detail: "Please connect your wallet to continue",
      };
    }

    if (canCreateProposal) {
      return {
        canCreate: true,
        message: "You are authorized to create proposals",
        detail: isManager
          ? "Manager permissions"
          : `${stableAccountVotes?.toString() || "0"} voting power`,
      };
    }

    return {
      canCreate: false,
      message: "Insufficient permissions to create proposal",
      detail:
        gatingType === ProposalGatingType.MANAGER
          ? "Only the manager can create proposals"
          : `Required: ${threshold?.toString() || "0"} voting power`,
    };
  }, [
    address,
    canCreateProposal,
    isManager,
    stableAccountVotes,
    threshold,
    gatingType,
  ]);

  const authStatus = getAuthorizationMessage();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary mb-2">
          Create Proposal
        </h1>
        <p className="text-secondary">
          Create an on-chain governance proposal for the DAO to vote on.
        </p>
      </div>

      <FormProvider {...form}>
        <form>
          <div className="space-y-6">
            {/* Proposal Type Selector */}
            <Card>
              <CardContent className="pt-6">
                <ProposalTypeSelector
                  control={form.control}
                  validProposalTypes={validProposalTypes}
                  selectedProposalType={selectedProposalType}
                />
              </CardContent>
            </Card>

            {/* Title and Description */}
            <Card>
              <CardContent className="pt-6">
                <ProposalFormFields control={form.control} />
              </CardContent>
            </Card>

            {/* Transactions Section - Based on Voting Type */}
            {votingType === ProposalVotingType.BASIC && (
              <Card>
                <CardContent className="pt-6">
                  <BasicTransactionsForm control={form.control} />
                </CardContent>
              </Card>
            )}

            {votingType === ProposalVotingType.APPROVAL && (
              <Card>
                <CardContent className="pt-6">
                  <ApprovalProposalFormSection control={form.control} />
                </CardContent>
              </Card>
            )}

            {votingType === ProposalVotingType.OPTIMISTIC && (
              <Card>
                <CardContent className="pt-6">
                  <div>
                    <h3 className="text-lg font-semibold text-primary mb-2">
                      Optimistic Proposal
                    </h3>
                    <p className="text-secondary text-sm">
                      Optimistic proposals automatically pass unless 12% vote
                      against. No transactions can be attached to optimistic
                      proposals - they are used for social signaling only.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Authorization Status and Submit */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="text-sm">
                    {authStatus.canCreate ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckIcon className="h-4 w-4" />
                        {authStatus.message}
                      </span>
                    ) : (
                      <span className="text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {authStatus.message}
                      </span>
                    )}
                    <div className="text-xs text-tertiary mt-1">
                      {authStatus.detail}
                    </div>
                  </div>

                  <SubmitProposalButton
                    form={form}
                    canCreateProposal={canCreateProposal}
                    votingType={votingType}
                    proposalTypeId={form.watch("proposalTypeId")}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
