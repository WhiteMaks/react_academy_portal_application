import CoachV1Response from "../../api/models/coach/CoachV1Response";

const COACH_SPEC_CELL_TRUNCATE = 48;

export const formatCoachSpecializationsJoined = (coach: CoachV1Response): string => {
	const names = coach.specializations?.map(item => item.name.trim()).filter(Boolean) ?? [];
	return names.join(", ");
};

export const formatCoachSpecializationsCell = (
	coach: CoachV1Response
): {display: string; title?: string} => {
	const full = formatCoachSpecializationsJoined(coach);
	if (!full) return {display: "—"};
	if (full.length <= COACH_SPEC_CELL_TRUNCATE) return {display: full};
	return {display: `${full.slice(0, COACH_SPEC_CELL_TRUNCATE - 1)}…`, title: full};
};