import AcademyPortalService from "../AcademyPortalService";

export type GroupTotalFilter = {
	coach_id?: number;
	hall_id?: number;
};

export async function fetchGroupTotal(filter: GroupTotalFilter): Promise<number> {
	const service = AcademyPortalService.getInstance();
	const response = await service.getGroupsV1({
		coach_id: filter.coach_id,
		hall_id: filter.hall_id,
		limit: 1,
		offset: 0
	});
	return response.total;
}