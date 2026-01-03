"use client";

import { Control, useFieldArray, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UpdatedButton } from "@/components/Button";
import { XCircleIcon } from "@heroicons/react/20/solid";
import {
  CreateProposalFormData,
  TransactionType,
  EthereumAddress,
} from "../types";

interface BasicTransactionsFormProps {
  control: Control<CreateProposalFormData>;
}

export default function BasicTransactionsForm({
  control,
}: BasicTransactionsFormProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "transactions",
  });

  const addTransferTransaction = () => {
    append({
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
    append({
      type: TransactionType.CUSTOM,
      target: "" as EthereumAddress,
      value: "0",
      calldata: "0x",
      description: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-primary mb-2">
          Proposed Transactions
        </h3>
        <p className="text-sm text-secondary">
          Add transactions that will execute if this proposal passes. Transactions
          are optional - you can create a proposal without any transactions for
          social signaling.
        </p>
      </div>

      {fields.length === 0 && (
        <div className="p-4 bg-wash border border-line rounded-lg text-center">
          <p className="text-sm text-tertiary">
            No transactions added yet. Click a button below to add a transaction.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 border border-line rounded-lg space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-secondary">
                Transaction #{index + 1}{" "}
                <span className="text-xs text-tertiary">
                  ({field.type === TransactionType.TRANSFER ? "Transfer" : "Custom"})
                </span>
              </h4>
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-red-500 hover:text-red-700"
              >
                <XCircleIcon className="h-5 w-5" />
              </button>
            </div>

            {field.type === TransactionType.TRANSFER ? (
              <>
                <div>
                  <Label className="text-sm text-secondary">
                    Recipient Address
                  </Label>
                  <Controller
                    name={`transactions.${index}.recipient`}
                    control={control}
                    render={({ field: inputField, fieldState: { error } }) => (
                      <>
                        <Input
                          {...inputField}
                          placeholder="0x..."
                          className={error ? "border-red-500" : ""}
                        />
                        {error && (
                          <p className="text-xs text-red-500 mt-1">
                            {error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>

                <div>
                  <Label className="text-sm text-secondary">Amount</Label>
                  <Controller
                    name={`transactions.${index}.amount`}
                    control={control}
                    render={({ field: inputField, fieldState: { error } }) => (
                      <>
                        <Input
                          {...inputField}
                          type="text"
                          placeholder="Amount to transfer"
                          className={error ? "border-red-500" : ""}
                        />
                        {error && (
                          <p className="text-xs text-red-500 mt-1">
                            {error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label className="text-sm text-secondary">
                    Target Contract Address
                  </Label>
                  <Controller
                    name={`transactions.${index}.target`}
                    control={control}
                    render={({ field: inputField, fieldState: { error } }) => (
                      <>
                        <Input
                          {...inputField}
                          placeholder="0x..."
                          className={error ? "border-red-500" : ""}
                        />
                        {error && (
                          <p className="text-xs text-red-500 mt-1">
                            {error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>

                <div>
                  <Label className="text-sm text-secondary">Value (ETH)</Label>
                  <Controller
                    name={`transactions.${index}.value`}
                    control={control}
                    render={({ field: inputField, fieldState: { error } }) => (
                      <>
                        <Input
                          {...inputField}
                          type="text"
                          placeholder="0"
                          className={error ? "border-red-500" : ""}
                        />
                        {error && (
                          <p className="text-xs text-red-500 mt-1">
                            {error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>

                <div>
                  <Label className="text-sm text-secondary">Calldata</Label>
                  <Controller
                    name={`transactions.${index}.calldata`}
                    control={control}
                    render={({ field: inputField, fieldState: { error } }) => (
                      <>
                        <Textarea
                          {...inputField}
                          placeholder="0x..."
                          className={error ? "border-red-500" : ""}
                        />
                        {error && (
                          <p className="text-xs text-red-500 mt-1">
                            {error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>
              </>
            )}

            <div>
              <Label className="text-sm text-secondary">Description</Label>
              <Controller
                name={`transactions.${index}.description`}
                control={control}
                render={({ field: inputField, fieldState: { error } }) => (
                  <>
                    <Input
                      {...inputField}
                      placeholder="Brief description of this transaction"
                      className={error ? "border-red-500" : ""}
                    />
                    {error && (
                      <p className="text-xs text-red-500 mt-1">
                        {error.message}
                      </p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <UpdatedButton
          type="secondary"
          isSubmit={false}
          onClick={addTransferTransaction}
        >
          Add Transfer
        </UpdatedButton>
        <UpdatedButton
          type="secondary"
          isSubmit={false}
          onClick={addCustomTransaction}
        >
          Add Custom Transaction
        </UpdatedButton>
      </div>
    </div>
  );
}
