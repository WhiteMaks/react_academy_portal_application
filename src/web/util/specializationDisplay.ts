import SpecializationV1Response from "../../api/models/specialization/SpecializationV1Response";

export const specializationIsArchived = (spec: Pick<SpecializationV1Response, "archived_at">): boolean =>
	Boolean(spec.archived_at?.trim());

export const specializationStatusText = (
	spec: Pick<SpecializationV1Response, "activity_status" | "archived_at">
): string => {
	if (specializationIsArchived(spec)) return "В архиве";
	return spec.activity_status === "active" ? "Активна" : "Неактивна";
};

export const specializationStatusBadgeKind = (
	spec: Pick<SpecializationV1Response, "activity_status" | "archived_at">
): "active" | "inactive" | "archived" => {
	if (specializationIsArchived(spec)) return "archived";
	return spec.activity_status === "active" ? "active" : "inactive";
};

export const formatSpecializationCount = (value?: number): string =>
	value === undefined ? "—" : String(value);