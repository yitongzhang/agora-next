"use client";

import { useState, useEffect, useRef } from "react";
import classNames from "classnames";
import { useSignMessage } from "wagmi";
import { useSIWE } from "connectkit";
import { UpdatedButton } from "@/components/Button";
import Tenant from "@/lib/tenant/tenant";
import { useGetVotes } from "@/hooks/useGetVotes";
import { useManager } from "@/hooks/useManager";
import { useProposalThreshold } from "@/hooks/useProposalThreshold";
import { PLMConfig } from "@/app/proposals/draft/types";
import { LOCAL_STORAGE_SIWE_JWT_KEY } from "@/lib/constants";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDownIcon } from "@heroicons/react/20/solid";

const CreateProposalDraftButton = ({
  address,
  className,
}: {
  address: `0x${string}`;
  className?: string;
}) => {
  const [isPending, setIsPending] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const messageSigner = useSignMessage();
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { signIn } = useSIWE();
  const { ui } = Tenant.current();
  const protocolLevelCreateProposalButtonCheck = (
    ui.toggle("proposal-lifecycle")?.config as PLMConfig
  )?.protocolLevelCreateProposalButtonCheck;

  const { data: threshold } = useProposalThreshold({
    enabled: !!protocolLevelCreateProposalButtonCheck,
  });
  const { data: manager } = useManager({
    enabled: !!protocolLevelCreateProposalButtonCheck,
  });
  const { data: accountVotes } = useGetVotes({
    address: address as `0x${string}`,
    blockNumber: BigInt(0),
    enabled: !!address && !!protocolLevelCreateProposalButtonCheck,
  });

  // hydration issue fix
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isClient) return null;

  // Check if the account holder is the gov manager OR has enough VP such that they meet the proposal threshold.
  if (
    protocolLevelCreateProposalButtonCheck &&
    !(manager === address) &&
    !(accountVotes !== undefined && threshold !== undefined
      ? accountVotes >= threshold
      : false)
  ) {
    return null;
  }

  const handleDraftCreate = async () => {
    if (isPending) return;
    setIsPending(true);
    setShowDropdown(false);
    try {
      // Require SIWE JWT session before proceeding (middleware enforces it)
      let jwt: string | undefined;
      try {
        const session = localStorage.getItem(LOCAL_STORAGE_SIWE_JWT_KEY);
        const parsed = session ? JSON.parse(session) : null;
        jwt = parsed?.access_token as string | undefined;
      } catch {}
      if (!jwt) {
        // Try to initiate SIWE sign-in and then proceed
        try {
          await signIn();

          // Retry fetching the session for up to 10 seconds to handle potential race conditions
          // specifically observed with Brave Wallet
          let retries = 0;
          while (!jwt && retries < 50) {
            const session = localStorage.getItem(LOCAL_STORAGE_SIWE_JWT_KEY);
            const parsed = session ? JSON.parse(session) : null;
            jwt = parsed?.access_token as string | undefined;

            if (jwt) break;

            await new Promise((resolve) => setTimeout(resolve, 200));
            retries++;
          }
        } catch (e) {
          toast("Sign-in cancelled or failed. Please try again.");
          setIsPending(false);
          return;
        }
        if (!jwt) {
          toast("Session expired. Please sign in to continue.");
          setIsPending(false);
          return;
        }
      }

      const messagePayload = {
        action: "createDraft",
        creatorAddress: address,
        timestamp: new Date().toISOString(),
      };
      const message = JSON.stringify(messagePayload);
      const signature = await messageSigner
        .signMessageAsync({ message })
        .catch(() => undefined);
      if (!signature) {
        return;
      }
      const res = await fetch("/api/v1/drafts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          creatorAddress: address,
          message,
          signature,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const errMsg = body?.message || "Failed to create draft";
        throw new Error(errMsg);
      }
      const proposal = await res.json();
      const nextId = proposal.uuid;
      router.push(`/proposals/draft/${nextId}`);
    } catch (error) {
      console.error("Error creating draft proposal:", error);
      const message = (error as any)?.message || "Error creating draft";
      toast(message);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex">
        <UpdatedButton
          variant="rounded"
          type="primary"
          isLoading={isPending}
          disabled={isPending}
          aria-busy={isPending}
          aria-disabled={isPending}
          className={classNames("rounded-r-none border-r-0", className)}
          onClick={() => router.push("/proposals/create")}
        >
          Create proposal
        </UpdatedButton>
        <button
          type="button"
          onClick={() => setShowDropdown(!showDropdown)}
          className="px-2 bg-brandPrimary hover:bg-brandPrimary/90 text-neutral border border-line border-l-neutral/20 rounded-r-full transition-colors"
          aria-label="More options"
        >
          <ChevronDownIcon className="h-4 w-4" />
        </button>
      </div>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-56 bg-neutral border border-line rounded-lg shadow-lg z-50">
          <div className="py-1">
            <Link
              href="/proposals/create"
              className="block px-4 py-2 text-sm text-primary hover:bg-wash transition-colors"
              onClick={() => setShowDropdown(false)}
            >
              <div className="font-medium">Quick Create</div>
              <div className="text-xs text-tertiary">
                Submit directly on-chain
              </div>
            </Link>
            <button
              onClick={handleDraftCreate}
              className="w-full text-left px-4 py-2 text-sm text-primary hover:bg-wash transition-colors"
            >
              <div className="font-medium">Create Draft</div>
              <div className="text-xs text-tertiary">
                Multi-step proposal flow
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateProposalDraftButton;
