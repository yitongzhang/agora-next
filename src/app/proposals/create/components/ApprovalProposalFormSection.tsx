"use client";

import { Control, useFieldArray, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UpdatedButton } from "@/components/Button";
import { XCircleIcon } from "@heroicons/react/20/solid";
import {
  CreateProposalFormData,
  ApprovalCriteria,
  TransactionType,
  EthereumAddress,
} from "../types";

interface ApprovalProposalFormSectionProps {
  control: Control<CreateProposalFormData>;
}

export default function ApprovalProposalFormSection({
  control,
}: ApprovalProposalFormSectionProps) {
  const {
    fields: options,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: "approvalOptions",
  });

  const addOption = () => {
    appendOption({
      title: "",
      transactions: [],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-primary mb-2">
          Approval Settings
        </h3>
        <p className="text-sm text-secondary">
          Configure how voters can select options and how winners are determined.
        </p>
      </div>

      {/* Approval Parameters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm text-secondary">Budget (optional)</Label>
          <Controller
            name="approvalBudget"
            control={control}
            render={({ field }) => (
              <Input {...field} type="text" placeholder="0" />
            )}
          />
          <p className="text-xs text-tertiary mt-1">
            Maximum tokens that can be transferred across all options
          </p>
        </div>

        <div>
          <Label className="text-sm text-secondary">Max Options per Voter</Label>
          <Controller
            name="approvalMaxOptions"
            control={control}
            render={({ field }) => (
              <Input {...field} type="number" placeholder="3" min="1" />
            )}
          />
          <p className="text-xs text-tertiary mt-1">
            How many options each voter can select
          </p>
        </div>

        <div>
          <Label className="text-sm text-secondary">Winning Criteria</Label>
          <Controller
            name="approvalCriteria"
            control={control}
            render={({ field }) => (
              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => field.onChange(ApprovalCriteria.THRESHOLD)}
                  className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                    field.value === ApprovalCriteria.THRESHOLD
                      ? "border-brandPrimary bg-brandPrimary/10 text-brandPrimary"
                      : "border-line bg-wash text-secondary hover:border-tertiary"
                  }`}
                >
                  Threshold
                </button>
                <button
                  type="button"
                  onClick={() => field.onChange(ApprovalCriteria.TOP_CHOICES)}
                  className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                    field.value === ApprovalCriteria.TOP_CHOICES
                      ? "border-brandPrimary bg-brandPrimary/10 text-brandPrimary"
                      : "border-line bg-wash text-secondary hover:border-tertiary"
                  }`}
                >
                  Top Choices
                </button>
              </div>
            )}
          />
        </div>

        <Controller
          name="approvalCriteria"
          control={control}
          render={({ field }) =>
            field.value === ApprovalCriteria.THRESHOLD ? (
              <div>
                <Label className="text-sm text-secondary">Threshold (%)</Label>
                <Controller
                  name="approvalThreshold"
                  control={control}
                  render={({ field: thresholdField }) => (
                    <Input
                      {...thresholdField}
                      type="number"
                      placeholder="50"
                      min="0"
                      max="100"
                    />
                  )}
                />
                <p className="text-xs text-tertiary mt-1">
                  Minimum % of votes for an option to win
                </p>
              </div>
            ) : (
              <div>
                <Label className="text-sm text-secondary">Top Choices</Label>
                <Controller
                  name="approvalTopChoices"
                  control={control}
                  render={({ field: topField }) => (
                    <Input
                      {...topField}
                      type="number"
                      placeholder="1"
                      min="1"
                    />
                  )}
                />
                <p className="text-xs text-tertiary mt-1">
                  Number of top-voted options that win
                </p>
              </div>
            )
          }
        />
      </div>

      {/* Options */}
      <div>
        <h4 className="font-medium text-secondary mb-4">Options</h4>

        {options.length === 0 && (
          <div className="p-4 bg-wash border border-line rounded-lg text-center mb-4">
            <p className="text-sm text-tertiary">
              No options added yet. Add at least one option for voters to choose
              from.
            </p>
          </div>
        )}

        <div className="space-y-4">
          {options.map((option, optionIndex) => (
            <OptionItem
              key={option.id}
              control={control}
              optionIndex={optionIndex}
              onRemove={() => removeOption(optionIndex)}
            />
          ))}
        </div>

        <div className="mt-4">
          <UpdatedButton type="secondary" isSubmit={false} onClick={addOption}>
            Add Option
          </UpdatedButton>
        </div>
      </div>
    </div>
  );
}

interface OptionItemProps {
  control: Control<CreateProposalFormData>;
  optionIndex: number;
  onRemove: () => void;
}

function OptionItem({ control, optionIndex, onRemove }: OptionItemProps) {
  const {
    fields: transactions,
    append: appendTransaction,
    remove: removeTransaction,
  } = useFieldArray({
    control,
    name: `approvalOptions.${optionIndex}.transactions`,
  });

  const addTransferTransaction = () => {
    appendTransaction({
      type: TransactionType.TRANSFER,
      target: "" as EthereumAddress,
      value: "0",
      calldata: "0x",
      description: "",
      recipient: "",
      amount: "",
    });
  };

  const addCustomTransaction = () => {
    appendTransaction({
      type: TransactionType.CUSTOM,
      target: "" as EthereumAddress,
      value: "0",
      calldata: "0x",
      description: "",
    });
  };

  return (
    <div className="p-4 border border-line rounded-lg space-y-4">
      <div className="flex items-center justify-between">
        <h5 className="font-medium text-secondary">Option #{optionIndex + 1}</h5>
        <button
          type="button"
          onClick={onRemove}
          className="text-red-500 hover:text-red-700"
        >
          <XCircleIcon className="h-5 w-5" />
        </button>
      </div>

      <div>
        <Label className="text-sm text-secondary">Option Title</Label>
        <Controller
          name={`approvalOptions.${optionIndex}.title`}
          control={control}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Enter option title"
                className={error ? "border-red-500" : ""}
              />
              {error && (
                <p className="text-xs text-red-500 mt-1">{error.message}</p>
              )}
            </>
          )}
        />
      </div>

      {/* Transactions for this option */}
      {transactions.length > 0 && (
        <div className="space-y-3 pl-4 border-l-2 border-line">
          <p className="text-sm text-tertiary">Transactions for this option:</p>
          {transactions.map((tx, txIndex) => (
            <div
              key={tx.id}
              className="p-3 bg-wash rounded-lg space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-tertiary">
                  Transaction #{txIndex + 1} (
                  {tx.type === TransactionType.TRANSFER ? "Transfer" : "Custom"})
                </span>
                <button
                  type="button"
                  onClick={() => removeTransaction(txIndex)}
                  className="text-red-500 hover:text-red-700 text-xs"
                >
                  Remove
                </button>
              </div>

              {tx.type === TransactionType.TRANSFER ? (
                <>
                  <Controller
                    name={`approvalOptions.${optionIndex}.transactions.${txIndex}.recipient`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Recipient address"
                        className="text-sm"
                      />
                    )}
                  />
                  <Controller
                    name={`approvalOptions.${optionIndex}.transactions.${txIndex}.amount`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Amount"
                        className="text-sm"
                      />
                    )}
                  />
                </>
              ) : (
                <>
                  <Controller
                    name={`approvalOptions.${optionIndex}.transactions.${txIndex}.target`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Target contract"
                        className="text-sm"
                      />
                    )}
                  />
                  <Controller
                    name={`approvalOptions.${optionIndex}.transactions.${txIndex}.value`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Value (ETH)"
                        className="text-sm"
                      />
                    )}
                  />
                  <Controller
                    name={`approvalOptions.${optionIndex}.transactions.${txIndex}.calldata`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Calldata (0x...)"
                        className="text-sm"
                      />
                    )}
                  />
                </>
              )}

              <Controller
                name={`approvalOptions.${optionIndex}.transactions.${txIndex}.description`}
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    placeholder="Description"
                    className="text-sm"
                  />
                )}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={addTransferTransaction}
          className="text-xs px-3 py-1 border border-line rounded-lg text-tertiary hover:text-secondary hover:border-tertiary transition-colors"
        >
          + Add Transfer
        </button>
        <button
          type="button"
          onClick={addCustomTransaction}
          className="text-xs px-3 py-1 border border-line rounded-lg text-tertiary hover:text-secondary hover:border-tertiary transition-colors"
        >
          + Add Custom TX
        </button>
      </div>
    </div>
  );
}
