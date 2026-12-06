import AcademyPortalService from "../AcademyPortalService";
import GroupV1Response from "../models/group/GroupV1Response";
import {LIST_QUERY_MAX_LIMIT} from "../constants/listPagination";

export async function fetchAllGroupsByStatus(
	service: AcademyPortalService,
	activityStatus?: "active" | "inactive"
): Promise<GroupV1Response[]> {
	const groups: GroupV1Response[] = [];
	let offset = 0;
	let total = 0;

	while (true) {
		const page = await service.getGroupsV1({
			limit: LIST_QUERY_MAX_LIMIT,
			offset,
			activity_status: activityStatus
		});
		total = page.total;
		groups.push(...page.groups);
		offset += page.groups.length;
		if (page.groups.length === 0 || groups.length >= total) {
			break;
		}
	}

	return groups;
}