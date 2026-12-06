import AcademyPortalService from "../AcademyPortalService";
import CoachV1Response from "../models/coach/CoachV1Response";
import {LIST_QUERY_MAX_LIMIT} from "../constants/listPagination";

export async function fetchAllActiveCoaches(service: AcademyPortalService): Promise<CoachV1Response[]> {
	const coaches: CoachV1Response[] = [];
	let offset = 0;
	let total = 0;

	while (true) {
		const page = await service.getCoachesV1({limit: LIST_QUERY_MAX_LIMIT, offset});
		total = page.total;
		coaches.push(...page.coaches);
		offset += page.coaches.length;
		if (page.coaches.length === 0 || coaches.length >= total) {
			break;
		}
	}

	return coaches.filter(coach => coach.activity_status === "active");
}