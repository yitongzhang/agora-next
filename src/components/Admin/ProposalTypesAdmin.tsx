"use client";

import { Separator } from "@/components/ui/separator";
import { Fragment, useState, useCallback, useMemo } from "react";
import { Plus, ArrowLeft, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProposalType from "./ProposalType";
import { useReadContract } from "wagmi";
import { useAccount } from "wagmi";
import Tenant from "@/lib/tenant/tenant";
import { TENANT_NAMESPACES } from "@/lib/constants";
import toast from "react-hot-toast";
import BlockScanUrls from "../shared/BlockScanUrl";
import { FormattedProposalType } from "@/lib/types";
import Link from "next/link";

const RestrictedCallout = () => {
  const { address, isConnected } = useAccount();
  const { contracts, namespace } = Tenant.current();

  const { data: managerAddress } = useReadContract({
    address: contracts.governor?.address as `0x${string}`,
    abi: contracts.governor.abi,
    functionName: "manager",
    chainId: contracts.governor?.chain.id,
  }) as { data: `0x${string}` };

  const { data: adminAddress } = useReadContract({
    address: contracts.governor?.address as `0x${string}`,
    abi: contracts.governor.abi,
    functionName: "admin",
    chainId: contracts.governor?.chain.id,
  }) as { data: `0x${string}` };

  const { data: timelockAddress } = useReadContract({
    address: contracts.governor?.address as `0x${string}`,
    abi: contracts.governor.abi,
    functionName: "timelock",
    chainId: contracts.governor?.chain.id,
  }) as { data: `0x${string}` };

  let addressesToRender = [
    {
      address: timelockAddress,
      label: "Timelock",
    },
  ];

  if (namespace === TENANT_NAMESPACES.OPTIMISM) {
    addressesToRender.push({
      address: managerAddress,
      label: "Manager",
    });
  } else {
    addressesToRender.push({
      address: adminAddress,
      label: "Admin",
    });
  }

  if (
    isConnected &&
    !addressesToRender.some((addr) => addr.address === address)
  ) {
    return (
      <div className="text-sm max-w-[800px] rounded border-2 p-4 bg-negative/10 border-negative text-negative mt-4 overflow-x-auto overflow-y-hidden">
        Only the following addresses can create or update proposal types:
        <ul className="list-disc list-inside">
          {addressesToRender.map((addr) => (
            <li key={addr.address}>
              <span className="font-semibold px-1 py-0.5 rounded-lg bg-negative/20">
                {addr.address}
              </span>{" "}
            </li>
          ))}
        </ul>
        You are not currently logged in as one of the addresses above.
      </div>
    );
  }

  return null;
};

const ProposalTypesInfo = () => {
  return (
    <div className="bg-wash rounded-lg p-4 mb-6 border border-line">
      <h3 className="font-semibold text-primary mb-2">About Proposal Types</h3>
      <p className="text-sm text-secondary mb-3">
        Proposal types define the governance rules for different categories of proposals.
        Each type specifies:
      </p>
      <ul className="text-sm text-secondary list-disc list-inside space-y-1">
        <li>
          <span className="font-medium">Quorum</span> - The minimum percentage of votable supply required for the proposal to be valid
        </li>
        <li>
          <span className="font-medium">Approval Threshold</span> - The minimum percentage of votes in favor required for the proposal to pass
        </li>
        <li>
          <span className="font-medium">Voting Module</span> - The type of voting mechanism (Standard, Approval, or Optimistic)
        </li>
      </ul>
      <p className="text-sm text-secondary mt-3">
        Changes to proposal types are submitted as on-chain transactions to the ProposalTypesConfigurator contract.
      </p>
    </div>
  );
};

export default function ProposalTypesAdmin({
  votableSupply,
  proposalTypes,
}: {
  votableSupply: string;
  proposalTypes: FormattedProposalType[];
}) {
  const allScopes = useMemo(() => {
    return proposalTypes.flatMap((proposalType) => proposalType.scopes ?? []);
  }, [proposalTypes]);

  const fmtPropTypes = useMemo(
    () =>
      proposalTypes
        ?.filter((proposalType) => !!proposalType?.name)
        .map(
          ({ quorum, approval_threshold, name, proposal_type_id, scopes }) => ({
            name,
            quorum: Number(quorum) / 100,
            approval_threshold: Number(approval_threshold) / 100,
            proposal_type_id: Number(proposal_type_id),
            isClientSide: false,
            scopes,
          })
        ),
    []
  );

  const [propTypes, setPropTypes] = useState<FormattedProposalType[]>(
    fmtPropTypes ?? []
  );

  const handleDeleteProposalType = useCallback((id: number, hash?: string) => {
    toast.success(
      <div className="flex flex-col items-center gap-2 p-1">
        <span className="text-sm font-semibold">Proposal type deleted</span>
        {hash && <BlockScanUrls hash1={hash} />}
      </div>
    );
    setPropTypes((prevPropTypes) =>
      prevPropTypes.filter(
        (proposalType) => id !== proposalType.proposal_type_id
      )
    );
  }, []);

  const handleSuccessSetProposalType = useCallback(
    (id: number, hash?: string) => {
      toast.success(
        <div className="flex flex-col items-center gap-2 p-1">
          <span className="text-sm font-semibold">Proposal type updated</span>
          {hash && <BlockScanUrls hash1={hash} />}
        </div>
      );
      setPropTypes((prevPropTypes) =>
        prevPropTypes.map((proposalType) => {
          if (proposalType.proposal_type_id === id) {
            return { ...proposalType, isClientSide: false };
          }
          return proposalType;
        })
      );
    },
    []
  );

  const handleAddNewProposalType = useCallback(() => {
    setPropTypes((prevPropTypes) => [
      ...prevPropTypes,
      {
        quorum: 50,
        approval_threshold: 50,
        name: "",
        proposal_type_id: prevPropTypes.length,
        isClientSide: true,
        scopes: [],
      },
    ]);
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin" className="text-secondary hover:text-primary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="font-extrabold text-3xl text-primary">
            Proposal Types
          </h1>
          <p className="text-secondary mt-1">
            Create and manage different types of proposals for your governance system
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-secondary" />
          <span className="text-sm text-secondary">
            {propTypes.length} type{propTypes.length !== 1 ? "s" : ""} configured
          </span>
        </div>
      </div>

      <ProposalTypesInfo />

      <RestrictedCallout />

      {/* Proposal Types List */}
      <section className="gl_box bg-neutral mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-xl text-primary">
            Configured Proposal Types
          </h2>
          <Button
            onClick={handleAddNewProposalType}
            className="gap-2"
            variant="outline"
          >
            <Plus className="w-4 h-4" />
            Add Proposal Type
          </Button>
        </div>

        {propTypes.length === 0 ? (
          <div className="text-center py-12 border rounded-lg bg-wash">
            <Settings className="w-12 h-12 text-tertiary mx-auto mb-4" />
            <h3 className="font-semibold text-primary mb-2">No Proposal Types</h3>
            <p className="text-secondary mb-4">
              Get started by creating your first proposal type.
            </p>
            <Button onClick={handleAddNewProposalType} className="gap-2">
              <Plus className="w-4 h-4" />
              Create First Proposal Type
            </Button>
          </div>
        ) : (
          <>
            {propTypes.map((proposalType, index) => (
              <Fragment key={proposalType.proposal_type_id}>
                {index > 0 && <Separator className="my-8" />}
                <ProposalType
                  votableSupply={votableSupply}
                  proposalType={proposalType}
                  index={proposalType.proposal_type_id}
                  onDelete={handleDeleteProposalType}
                  onSuccessSetProposalType={handleSuccessSetProposalType}
                  availableScopes={allScopes ?? []}
                />
              </Fragment>
            ))}

            <Separator className="my-8" />

            <div
              className="inline-flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleAddNewProposalType}
            >
              <Button
                size="icon"
                className="w-8 h-8 rounded-full"
                variant="secondary"
              >
                <Plus className="w-3.5 h-3.5 text-neutral" />
              </Button>
              <p className="text-sm text-secondary">Add another proposal type</p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
