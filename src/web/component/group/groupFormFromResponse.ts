import GroupV1Response from "../../../api/models/group/GroupV1Response";
import {formatGroupHallDisplay} from "../../util/groupDisplay";
import {GroupFormValues} from "./groupFormTypes";

export const groupResponseToFormValues = (group: GroupV1Response): GroupFormValues => ({
	name: group.name,
	coach_id: String(group.coach_id),
	hall_id: String(group.hall_id),
	hall_display: formatGroupHallDisplay(group.hall),
	specialization_id: String(group.specialization_id),
	age_label: group.age_label?.trim() ?? "",
	note: group.note?.trim() ?? ""
});

export const isGroupFormDirty = (form: GroupFormValues, baseline: GroupFormValues): boolean =>
	form.name !== baseline.name ||
	form.coach_id !== baseline.coach_id ||
	form.specialization_id !== baseline.specialization_id ||
	form.age_label !== baseline.age_label ||
	form.note !== baseline.note;