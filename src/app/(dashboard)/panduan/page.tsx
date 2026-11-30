import { requireActiveUser } from "@/lib/auth/guards";
import { activeBranch } from "@/lib/auth/permissions";
import { GuidePage } from "@/features/guide/guide-page";

export default async function Page({ searchParams }: { searchParams: Promise<{ branch?: string }> }) {
  const context = await requireActiveUser(), params = await searchParams;
  const requested = params.branch && context.scopes.some(scope => scope.branch_code === params.branch) ? params.branch : undefined;
  const branch = activeBranch(context.scopes, context.profile.branch_code, requested);
  return <GuidePage scopes={context.scopes} branch={branch} canSimulate={context.canSimulate} isSimulation={context.isSimulation}/>;
}
