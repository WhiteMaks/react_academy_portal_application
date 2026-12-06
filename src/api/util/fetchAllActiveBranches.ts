import AcademyPortalService from "../AcademyPortalService";
import BranchV1Response from "../models/branch/BranchV1Response";
import {LIST_QUERY_MAX_LIMIT} from "../constants/listPagination";

export async function fetchAllActiveBranches(service: AcademyPortalService): Promise<BranchV1Response[]> {
	const branches: BranchV1Response[] = [];
	let offset = 0;
	let total = 0;

	while (true) {
		const page = await service.getBranchesV1({limit: LIST_QUERY_MAX_LIMIT, offset});
		total = page.total;
		branches.push(...page.branches);
		offset += page.branches.length;
		if (page.branches.length === 0 || branches.length >= total) {
			break;
		}
	}

	return branches.filter(branch => branch.activity_status === "active");
}