import GroupV1Response from "../../../api/models/group/GroupV1Response";
import {formatGroupHallDisplay} from "../../util/groupDisplay";
import {GroupFormValues} from "./groupFormTypes";

export const groupResponseToFormValues = (group: GroupV1Response): GroupFormValues => ({
	name: group.name,
	coach_ids: group.coaches.length > 0 ? group.coaches.map(coach => String(coach.id)) : [""],
	hall_id: String(group.hall_id),
	hall_display: formatGroupHallDisplay(group.hall),
	specialization_id: String(group.specialization_id),
	age_label: group.age_label?.trim() ?? "",
	note: group.note?.trim() ?? ""
});

const coachIdsEqual = (a: string[], b: string[]): boolean =>
	a.length === b.length && a.every((value, index) => value === b[index]);

export const isGroupFormDirty = (form: GroupFormValues, baseline: GroupFormValues): boolean =>
	form.name !== baseline.name ||
	!coachIdsEqual(form.coach_ids, baseline.coach_ids) ||
	form.specialization_id !== baseline.specialization_id ||
	form.age_label !== baseline.age_label ||
	form.note !== baseline.note;