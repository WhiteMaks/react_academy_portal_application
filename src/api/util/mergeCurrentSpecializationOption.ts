import SpecializationV1Response from "../models/specialization/SpecializationV1Response";

export type GroupSpecializationCurrent = {
	specialization_id: number;
	specialization_name: string;
	specialization_archived: boolean;
};

export type SpecializationSelectOption = {value: string; label: string};

export const mergeCurrentSpecializationOption = (
	activeList: SpecializationV1Response[],
	current?: GroupSpecializationCurrent | null
): SpecializationSelectOption[] => {
	const options: SpecializationSelectOption[] = activeList.map(spec => ({
		value: String(spec.id),
		label: spec.name
	}));
	if (!current || current.specialization_id <= 0) {
		return options;
	}
	const alreadyListed = options.some(option => option.value === String(current.specialization_id));
	if (alreadyListed) {
		return options;
	}
	const archivedSuffix = current.specialization_archived ? " (в архиве)" : "";
	options.push({
		value: String(current.specialization_id),
		label: `${current.specialization_name}${archivedSuffix}`
	});
	return options;
};