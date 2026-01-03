"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import CreateTopicModal from "./CreateTopicModal";
import { useForumPermissionsContext } from "@/contexts/ForumPermissionsContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function CreateTopicButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const permissions = useForumPermissionsContext();

  const canCreate = permissions.canCreateTopic;
  const isLoading = permissions.isLoading;

  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <Button
                variant="default"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading || !canCreate}
                className="gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>New Post</span>
              </Button>
            </span>
          </TooltipTrigger>
          {!canCreate && !isLoading && permissions.reasons.topics && (
            <TooltipContent>
              <p>{permissions.reasons.topics}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>

      <CreateTopicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
