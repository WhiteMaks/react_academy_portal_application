import AcademyPortalService from "../AcademyPortalService";
import SpecializationV1Response from "../models/specialization/SpecializationV1Response";
import {SPECIALIZATIONS_LIST_MAX_LIMIT} from "../constants/specializationFieldLimits";

export async function fetchAllActiveSpecializations(
	service: AcademyPortalService
): Promise<SpecializationV1Response[]> {
	const response = await service.getSpecializationsV1({
		activity_status: "active",
		limit: SPECIALIZATIONS_LIST_MAX_LIMIT,
		offset: 0
	});
	return response.specializations.filter(spec => !spec.archived_at);
}