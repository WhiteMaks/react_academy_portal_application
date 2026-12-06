import AcademyPortalService from "../AcademyPortalService";
import HallV1Response from "../models/hall/HallV1Response";
import {LIST_QUERY_MAX_LIMIT} from "../constants/listPagination";
import {fetchAllBranchHalls} from "./fetchAllBranchHalls";

export async function fetchAllActiveHalls(service: AcademyPortalService): Promise<HallV1Response[]> {
	const halls: HallV1Response[] = [];
	let offset = 0;
	let total = 0;

	while (true) {
		const page = await service.getBranchesV1({limit: LIST_QUERY_MAX_LIMIT, offset});
		total = page.total;
		for (const branch of page.branches) {
			const branchHalls = await fetchAllBranchHalls(service, String(branch.id));
			for (const hall of branchHalls.halls) {
				if (hall.activity_status !== "active") continue;
				halls.push({
					...hall,
					branch_name: hall.branch_name ?? branch.name
				});
			}
		}
		offset += page.branches.length;
		if (page.branches.length === 0 || offset >= total) {
			break;
		}
	}

	return halls;
}