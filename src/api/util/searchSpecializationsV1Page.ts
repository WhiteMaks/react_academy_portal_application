import AcademyPortalService from "../AcademyPortalService";
import SpecializationV1Response from "../models/specialization/SpecializationV1Response";
import {LIST_QUERY_MAX_LIMIT} from "../constants/listPagination";

export type SpecializationsV1Page = {
	specializations: SpecializationV1Response[];
	total: number;
};

/** Постраничный поиск активных неархивных специализаций. */
export async function searchSpecializationsV1Page(
	service: AcademyPortalService,
	params: {q?: string; offset: number}
): Promise<SpecializationsV1Page> {
	const page = await service.getSpecializationsV1({
		q: params.q?.trim() || undefined,
		activity_status: "active",
		limit: LIST_QUERY_MAX_LIMIT,
		offset: params.offset
	});
	return {
		specializations: page.specializations.filter(spec => !spec.archived_at),
		total: page.total
	};
}