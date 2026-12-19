import PostGroupV1Request from "../../../api/models/group/PostGroupV1Request";
import PutGroupV1Request from "../../../api/models/group/PutGroupV1Request";
import {
	GROUP_AGE_LABEL_MAX_LEN,
	GROUP_FIELD_TOO_LONG_MSG,
	GROUP_NAME_MAX_LEN,
	GROUP_NOTE_MAX_LEN
} from "../../../api/constants/groupFieldLimits";
import {GroupCoachRowErrors, GroupFormFieldErrors, GroupFormValues} from "./groupFormTypes";

const tooLong = (value: string, max: number) => value.trim().length > max;

export type GroupFormValidateFailure = {
	ok: false;
	errors: GroupFormFieldErrors;
	coachRowErrors: GroupCoachRowErrors;
};

export type GroupFormValidateResult =
	| {ok: true; body: PostGroupV1Request}
	| GroupFormValidateFailure;

const parseCoachIds = (coachIds: string[]): {ids: number[] | null; coachRowErrors: GroupCoachRowErrors} => {
	const coachRowErrors: GroupCoachRowErrors = {};
	const parsed: number[] = [];
	const seen = new Map<number, number>();

	for (let index = 0; index < coachIds.length; index++) {
		const raw = coachIds[index].trim();
		if (!raw) {
			coachRowErrors[index] = "Выберите тренера";
			continue;
		}
		const id = Number(raw);
		if (!Number.isSafeInteger(id) || id <= 0) {
			coachRowErrors[index] = "Выберите тренера";
			continue;
		}
		if (seen.has(id)) {
			coachRowErrors[index] = "Тренер указан дважды";
			continue;
		}
		seen.set(id, index);
		parsed.push(id);
	}

	if (parsed.length === 0 && Object.keys(coachRowErrors).length === 0) {
		coachRowErrors[0] = "Выберите тренера";
	}

	if (Object.keys(coachRowErrors).length > 0) {
		return {ids: null, coachRowErrors};
	}
	return {ids: parsed, coachRowErrors};
};

const sharedScalarValidation = (
	form: GroupFormValues,
	errors: GroupFormFieldErrors,
	includeHall: boolean
) => {
	const name = form.name.trim();
	if (!name) errors.name = "Укажите название группы";
	else if (tooLong(name, GROUP_NAME_MAX_LEN)) {
		errors.name = GROUP_FIELD_TOO_LONG_MSG(GROUP_NAME_MAX_LEN);
	}

	if (includeHall) {
		const hallId = Number(form.hall_id);
		if (!form.hall_id.trim() || !Number.isSafeInteger(hallId) || hallId <= 0) {
			errors.hall_id = "Выберите зал";
		}
	}

	const specializationId = Number(form.specialization_id);
	if (!form.specialization_id.trim() || !Number.isSafeInteger(specializationId) || specializationId <= 0) {
		errors.specialization_id = "Выберите специализацию";
	}

	const ageLabel = form.age_label.trim();
	if (ageLabel && tooLong(ageLabel, GROUP_AGE_LABEL_MAX_LEN)) {
		errors.age_label = GROUP_FIELD_TOO_LONG_MSG(GROUP_AGE_LABEL_MAX_LEN);
	}

	const note = form.note.trim();
	if (note && tooLong(note, GROUP_NOTE_MAX_LEN)) {
		errors.note = GROUP_FIELD_TOO_LONG_MSG(GROUP_NOTE_MAX_LEN);
	}

	return {
		name,
		hallId: includeHall ? Number(form.hall_id) : undefined,
		specializationId,
		ageLabel,
		note
	};
};

export const validateGroupCreateForm = (form: GroupFormValues): GroupFormValidateResult => {
	const errors: GroupFormFieldErrors = {};
	const parsed = sharedScalarValidation(form, errors, true);
	const {ids: coachIds, coachRowErrors} = parseCoachIds(form.coach_ids);
	if (coachIds === null || Object.keys(errors).length > 0) {
		return {ok: false, errors, coachRowErrors};
	}
	const body: PostGroupV1Request = {
		name: parsed.name,
		coach_ids: coachIds,
		hall_id: parsed.hallId as number,
		specialization_id: parsed.specializationId
	};
	if (parsed.ageLabel) body.age_label = parsed.ageLabel;
	if (parsed.note) body.note = parsed.note;
	return {ok: true, body};
};

export const validateGroupDetailForm = (
	form: GroupFormValues
):
	| GroupFormValidateFailure
	| {ok: true; putBody: Omit<PutGroupV1Request, "activity_status">} => {
	const errors: GroupFormFieldErrors = {};
	const parsed = sharedScalarValidation(form, errors, false);
	const {ids: coachIds, coachRowErrors} = parseCoachIds(form.coach_ids);
	if (coachIds === null || Object.keys(errors).length > 0) {
		return {ok: false, errors, coachRowErrors};
	}
	const putBody: Omit<PutGroupV1Request, "activity_status"> = {
		name: parsed.name,
		coach_ids: coachIds,
		specialization_id: parsed.specializationId
	};
	if (parsed.ageLabel) putBody.age_label = parsed.ageLabel;
	if (parsed.note) putBody.note = parsed.note;
	return {ok: true, putBody};
};

export const groupFormToPutBody = (
	form: GroupFormValues,
	activityStatus: string
): PutGroupV1Request | null => {
	const validated = validateGroupDetailForm(form);
	if (!validated.ok || !("putBody" in validated)) return null;
	return {...validated.putBody, activity_status: activityStatus};
};