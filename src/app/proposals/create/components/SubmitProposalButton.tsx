"use client";

import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useAccount, useSimulateContract, useWriteContract } from "wagmi";
import { encodeAbiParameters, parseEther, encodeFunctionData } from "viem";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import Tenant from "@/lib/tenant/tenant";
import { UpdatedButton } from "@/components/Button";
import { useOpenDialog } from "@/components/Dialogs/DialogProvider/DialogProvider";
import { trackEvent } from "@/lib/analytics";
import { ANALYTICS_EVENT_NAMES } from "@/lib/types.d";
import {
  CreateProposalFormData,
  ProposalVotingType,
  TransactionType,
  ApprovalCriteria,
} from "../types";
import {
  PLMConfig,
  ProposalType,
  ProposalScope,
} from "@/app/proposals/draft/types";
import { ZERO_ADDRESS } from "@/lib/constants";

interface SubmitProposalButtonProps {
  form: UseFormReturn<CreateProposalFormData>;
  canCreateProposal: boolean;
  votingType: ProposalVotingType;
  proposalTypeId?: number;
}

export default function SubmitProposalButton({
  form,
  canCreateProposal,
  votingType,
  proposalTypeId,
}: SubmitProposalButtonProps) {
  const router = useRouter();
  const { address } = useAccount();
  const openDialog = useOpenDialog();
  const { contracts, ui } = Tenant.current();
  const [proposalCreated, setProposalCreated] = useState(false);

  const formData = form.watch();

  // Build the proposal input data based on voting type
  const buildInputData = () => {
    const description = `# ${formData.title}\n\n${formData.description}`;

    if (votingType === ProposalVotingType.BASIC) {
      return buildBasicInputData(formData, description);
    } else if (votingType === ProposalVotingType.APPROVAL) {
      return buildApprovalInputData(formData, description);
    } else if (votingType === ProposalVotingType.OPTIMISTIC) {
      return buildOptimisticInputData(formData, description);
    }

    return null;
  };

  const buildBasicInputData = (
    data: CreateProposalFormData,
    description: string
  ) => {
    const targets: `0x${string}`[] = [];
    const values: number[] = [];
    const calldatas: `0x${string}`[] = [];

    if (!data.transactions || data.transactions.length === 0) {
      // Empty proposal - add a no-op transaction
      const timelockAddress = contracts.timelock?.address;
      targets.push(
        contracts.supportScopes && timelockAddress
          ? (timelockAddress as `0x${string}`)
          : ZERO_ADDRESS
      );
      values.push(0);
      calldatas.push(
        contracts.supportScopes ? "0xf27a0c92" : ("0x" as `0x${string}`)
      );
    } else {
      data.transactions.forEach((tx) => {
        if (tx.type === TransactionType.TRANSFER && tx.recipient && tx.amount) {
          // Build transfer calldata
          const transferCalldata = encodeFunctionData({
            abi: [
              {
                name: "transfer",
                type: "function",
                inputs: [
                  { name: "_to", type: "address" },
                  { name: "_value", type: "uint256" },
                ],
                outputs: [{ name: "", type: "bool" }],
              },
            ],
            functionName: "transfer",
            args: [
              tx.recipient as `0x${string}`,
              parseEther(tx.amount),
            ],
          });
          targets.push(contracts.token.address as `0x${string}`);
          values.push(0);
          calldatas.push(transferCalldata);
        } else {
          targets.push(ethers.getAddress(tx.target) as `0x${string}`);
          values.push(parseInt(tx.value) || 0);
          calldatas.push(tx.calldata as `0x${string}`);
        }
      });
    }

    return [targets, values, calldatas, description, proposalTypeId || 0];
  };

  const buildApprovalInputData = (
    data: CreateProposalFormData,
    description: string
  ) => {
    const options = (data.approvalOptions || []).map((option) => {
      const formattedOption = {
        budgetTokensSpent: BigInt(0),
        targets: [] as `0x${string}`[],
        values: [] as bigint[],
        calldatas: [] as `0x${string}`[],
        description: option.title,
      };

      option.transactions.forEach((tx) => {
        if (tx.type === TransactionType.TRANSFER && tx.recipient && tx.amount) {
          const amount = parseEther(tx.amount);
          formattedOption.budgetTokensSpent += amount;

          const transferCalldata = encodeFunctionData({
            abi: [
              {
                name: "transfer",
                type: "function",
                inputs: [
                  { name: "_to", type: "address" },
                  { name: "_value", type: "uint256" },
                ],
                outputs: [{ name: "", type: "bool" }],
              },
            ],
            functionName: "transfer",
            args: [tx.recipient as `0x${string}`, amount],
          });

          formattedOption.targets.push(contracts.token.address as `0x${string}`);
          formattedOption.values.push(BigInt(0));
          formattedOption.calldatas.push(transferCalldata);
        } else {
          formattedOption.targets.push(
            ethers.getAddress(tx.target) as `0x${string}`
          );
          formattedOption.values.push(parseEther(tx.value || "0"));
          formattedOption.calldatas.push(tx.calldata as `0x${string}`);
        }
      });

      return formattedOption;
    });

    const settings = {
      maxApprovals: parseInt(data.approvalMaxOptions || "1"),
      criteria: data.approvalCriteria === ApprovalCriteria.THRESHOLD ? 0 : 1,
      budgetToken:
        parseInt(data.approvalBudget || "0") > 0
          ? (contracts.token.address as `0x${string}`)
          : (ethers.ZeroAddress as `0x${string}`),
      criteriaValue:
        data.approvalCriteria === ApprovalCriteria.THRESHOLD
          ? BigInt(parseInt(data.approvalThreshold || "0") * 100)
          : BigInt(parseInt(data.approvalTopChoices || "1")),
      budgetAmount: parseEther(data.approvalBudget || "0"),
    };

    const calldata = encodeAbiParameters(
      [
        {
          name: "proposalOptions",
          type: "tuple[]",
          components: [
            { name: "budgetTokensSpent", type: "uint256" },
            { name: "targets", type: "address[]" },
            { name: "values", type: "uint256[]" },
            { name: "calldatas", type: "bytes[]" },
            { name: "description", type: "string" },
          ],
        },
        {
          name: "proposalSettings",
          type: "tuple",
          components: [
            { name: "maxApprovals", type: "uint8" },
            { name: "criteria", type: "uint8" },
            { name: "budgetToken", type: "address" },
            { name: "criteriaValue", type: "uint128" },
            { name: "budgetAmount", type: "uint128" },
          ],
        },
      ],
      [options, settings]
    );

    const approvalModuleAddress = getModuleAddress(ProposalVotingType.APPROVAL);

    return [approvalModuleAddress, calldata, description, proposalTypeId || 0];
  };

  const buildOptimisticInputData = (
    data: CreateProposalFormData,
    description: string
  ) => {
    const disapprovalThreshold = 12; // 12% against threshold

    const calldata = encodeAbiParameters(
      [
        {
          name: "settings",
          type: "tuple",
          components: [
            { name: "againstThreshold", type: "uint248" },
            { name: "isRelativeToVotableSupply", type: "bool" },
          ],
        },
      ],
      [
        {
          againstThreshold: BigInt(disapprovalThreshold * 100),
          isRelativeToVotableSupply: true,
        },
      ]
    );

    const optimisticModuleAddress = getModuleAddress(
      ProposalVotingType.OPTIMISTIC
    );

    return [optimisticModuleAddress, calldata, description, proposalTypeId || 0];
  };

  const getModuleAddress = (
    type: ProposalVotingType
  ): `0x${string}` | null => {
    const plmToggle = ui.toggle("proposal-lifecycle");
    if (!plmToggle?.config) return null;

    const proposalTypes = (plmToggle.config as PLMConfig).proposalTypes;
    const proposalType = proposalTypes.find((pt) => pt?.type === type);

    if (!proposalType) return null;

    const tenant = Tenant.current();
    return tenant.isProd
      ? proposalType.prodAddress
      : proposalType.testnetAddress;
  };

  const inputData = buildInputData();

  // Determine the function name based on voting type
  const functionName =
    votingType === ProposalVotingType.BASIC ? "propose" : "proposeWithModule";

  const {
    data: config,
    isError: onPrepareError,
    isPending: isSimulating,
    error,
  } = useSimulateContract({
    address: contracts.governor.address as `0x${string}`,
    chainId: contracts.governor.chain.id,
    abi: contracts.governor.abi,
    functionName,
    args: inputData as any,
    query: {
      enabled: canCreateProposal && !proposalCreated && !!inputData,
    },
  });

  const { writeContractAsync, isPending: isWriteLoading } = useWriteContract();

  const handleSubmit = async () => {
    if (!canCreateProposal || !config) {
      toast.error("Unable to submit proposal. Please check your permissions.");
      return;
    }

    try {
      const txHash = await writeContractAsync(config.request);

      if (!txHash) {
        toast.error("Transaction failed");
        return;
      }

      setProposalCreated(true);

      trackEvent({
        event_name: ANALYTICS_EVENT_NAMES.CREATE_PROPOSAL,
        event_data: {
          transaction_hash: txHash,
          uses_plm: false,
          proposal_data: inputData,
        },
      });

      toast.success("Proposal submitted successfully!");

      // Show success dialog
      openDialog({
        type: "CONFIRM",
        params: {
          title: "Proposal Created!",
          message:
            "Your proposal has been submitted to the blockchain. It may take a few minutes for it to appear on the proposals page.",
          onConfirm: () => {
            router.push("/proposals");
          },
        },
      });
    } catch (err: any) {
      console.error("Error submitting proposal:", err);
      toast.error(err?.message || "Failed to submit proposal");
    }
  };

  const isLoading = isSimulating || isWriteLoading;
  const isDisabled = !canCreateProposal || proposalCreated || onPrepareError;

  const parseError = (error: any): string => {
    if (!error) return "Unknown error";

    const msg = error?.message?.toLowerCase() || "";

    if (msg.includes("one live proposal per proposer")) {
      return "You have an outstanding proposal. Please wait for it to complete.";
    }

    if (msg.includes("proposer votes below proposal threshold")) {
      return "Insufficient voting power to create proposals.";
    }

    return error?.shortMessage || error?.message || "Transaction simulation failed";
  };

  return (
    <div className="space-y-2">
      <UpdatedButton
        type={isDisabled ? "disabled" : "primary"}
        isLoading={isLoading}
        isSubmit={false}
        onClick={handleSubmit}
        className="min-w-[200px]"
      >
        {proposalCreated
          ? "Proposal Submitted"
          : isLoading
            ? "Preparing..."
            : "Submit Proposal"}
      </UpdatedButton>

      {onPrepareError && !proposalCreated && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{parseError(error)}</p>
        </div>
      )}
    </div>
  );
}
