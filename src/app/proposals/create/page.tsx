import { fetchProposalTypes } from "@/app/api/common/proposals/getProposals";
import CreateProposalClient from "./components/CreateProposalClient";
import Tenant from "@/lib/tenant/tenant";

const { ui } = Tenant.current();

export default async function CreateProposalPage() {
  const plmToggle = ui.toggle("proposal-lifecycle");

  if (!plmToggle?.enabled) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-primary mb-4">
            Create Proposal
          </h1>
          <p className="text-secondary">
            Proposal creation is not enabled for this DAO.
          </p>
        </div>
      </div>
    );
  }

  const proposalTypesData = await fetchProposalTypes();
  const proposalTypes = Array.isArray(proposalTypesData)
    ? proposalTypesData.map((type) => ({
        proposal_type_id: type.proposal_type_id,
        name: type.name,
        description: type.description,
        quorum: type.quorum,
        approval_threshold: type.approval_threshold,
        module: type.module,
      }))
    : [];

  return <CreateProposalClient proposalTypes={proposalTypes} />;
}
