import { z } from "zod";
import { isAddress } from "viem";

export enum ProposalVotingType {
  BASIC = "basic",
  APPROVAL = "approval",
  OPTIMISTIC = "optimistic",
}

export enum ApprovalCriteria {
  THRESHOLD = "Threshold",
  TOP_CHOICES = "Top choices",
}

export enum TransactionType {
  TRANSFER = "transfer",
  CUSTOM = "custom",
}

export type EthereumAddress = string & { __brand: "EthereumAddress" };

const ethereumAddressSchema = z
  .string()
  .refine((value): value is EthereumAddress => isAddress(value), {
    message: "Must be a valid Ethereum address.",
  });

export const transactionSchema = z.object({
  type: z.nativeEnum(TransactionType),
  target: ethereumAddressSchema,
  value: z.string().min(1, { message: "Value is required" }),
  calldata: z
    .string()
    .min(1, { message: "Calldata cannot be empty" })
    .regex(/^0x([0-9a-fA-F]{2})*$/, {
      message: "Calldata must be a valid hex string starting with 0x",
    }),
  description: z.string().min(1, { message: "Description is required" }),
  // For transfer type
  recipient: z
    .string()
    .refine((value) => !value || isAddress(value), {
      message: "Recipient must be a valid address.",
    })
    .optional(),
  amount: z.string().optional(),
});

export const approvalOptionSchema = z.object({
  title: z.string().min(1, { message: "Option title is required" }),
  transactions: z.array(transactionSchema),
});

export const createProposalSchema = z
  .object({
    votingType: z.nativeEnum(ProposalVotingType),
    proposalTypeId: z.number().optional(),
    title: z.string().min(1, { message: "Title is required" }),
    description: z.string().min(1, { message: "Description is required" }),
    // For basic proposals
    transactions: z.array(transactionSchema).optional(),
    // For approval proposals
    approvalCriteria: z.nativeEnum(ApprovalCriteria).optional(),
    approvalBudget: z.string().optional(),
    approvalMaxOptions: z.string().optional(),
    approvalThreshold: z.string().optional(),
    approvalTopChoices: z.string().optional(),
    approvalOptions: z.array(approvalOptionSchema).optional(),
  })
  .refine(
    (data) => {
      if (data.votingType === ProposalVotingType.APPROVAL) {
        return (
          data.approvalOptions && data.approvalOptions.length > 0
        );
      }
      return true;
    },
    {
      message: "Approval proposals must have at least one option",
      path: ["approvalOptions"],
    }
  );

export type CreateProposalFormData = z.infer<typeof createProposalSchema>;

export interface ProposalTypeConfig {
  proposal_type_id: number;
  name: string;
  description: string;
  quorum: number;
  approval_threshold: number;
  module?: string;
}
