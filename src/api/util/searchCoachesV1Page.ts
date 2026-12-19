import AcademyPortalService from "../AcademyPortalService";
import CoachV1Response from "../models/coach/CoachV1Response";
import {LIST_QUERY_MAX_LIMIT} from "../constants/listPagination";

export type CoachesV1Page = {
	coaches: CoachV1Response[];
	total: number;
};

/** Постраничный поиск тренеров; в выпадающем списке — только active. */
export async function searchCoachesV1Page(
	service: AcademyPortalService,
	params: {q?: string; offset: number}
): Promise<CoachesV1Page> {
	const page = await service.getCoachesV1({
		q: params.q?.trim() || undefined,
		limit: LIST_QUERY_MAX_LIMIT,
		offset: params.offset
	});
	return {
		coaches: page.coaches.filter(coach => coach.activity_status === "active"),
		total: page.total
	};
}