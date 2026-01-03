export const dynamic = "force-dynamic";

import ProposalTypesAdmin from "@/components/Admin/ProposalTypesAdmin";
import { fetchVotableSupply as apiFetchVotableSupply } from "@/app/api/common/votableSupply/getVotableSupply";
import { fetchProposalTypes } from "@/app/admin/actions";
import Tenant from "@/lib/tenant/tenant";

export const revalidate = 0;

async function fetchVotableSupply() {
  "use server";
  return apiFetchVotableSupply();
}

export default async function ProposalTypesPage() {
  const { ui } = Tenant.current();

  if (!ui.toggle("admin")) {
    return <div>Route not supported for namespace</div>;
  }

  const votableSupply = await fetchVotableSupply();
  const proposalTypes = await fetchProposalTypes();

  return (
    <ProposalTypesAdmin
      votableSupply={votableSupply}
      proposalTypes={proposalTypes}
    />
  );
}
