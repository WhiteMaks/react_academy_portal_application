import PostSpecializationV1Request from "../../../api/models/specialization/PostSpecializationV1Request";
import {
	SPECIALIZATION_FIELD_TOO_LONG_MSG,
	SPECIALIZATION_NAME_MAX_LEN
} from "../../../api/constants/specializationFieldLimits";
import {SpecializationFormFieldErrors, SpecializationFormValues} from "./specializationFormTypes";

const tooLong = (value: string, max: number) => value.trim().length > max;

export type SpecializationCreateValidateResult =
	| {ok: true; body: PostSpecializationV1Request}
	| {ok: false; errors: SpecializationFormFieldErrors};

export const validateSpecializationCreateForm = (
	form: Pick<SpecializationFormValues, "name">
): SpecializationCreateValidateResult => {
	const errors: SpecializationFormFieldErrors = {};
	const name = form.name.trim();
	if (!name) errors.name = "Укажите название";
	else if (tooLong(name, SPECIALIZATION_NAME_MAX_LEN)) {
		errors.name = SPECIALIZATION_FIELD_TOO_LONG_MSG(SPECIALIZATION_NAME_MAX_LEN);
	}
	if (Object.keys(errors).length > 0) {
		return {ok: false, errors};
	}
	return {ok: true, body: {name}};
};

export const validateSpecializationEditForm = (
	form: SpecializationFormValues
): SpecializationCreateValidateResult => {
	return validateSpecializationCreateForm(form);
};