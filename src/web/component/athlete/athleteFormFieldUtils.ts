import {
	ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN,
	ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN,
	ATHLETE_NAME_MAX_LEN,
	ATHLETE_NOTE_MAX_LEN,
	ATHLETE_PHONE_INPUT_MAX_LEN,
	trimToMax
} from "../../../api/constants/athleteFieldLimits";
import {maskBirthDateInput} from "../../util/athleteDisplay";
import {
	emptyIdentityFields,
	IdentityFieldsSnapshot,
	maskIdentityNumber,
	maskIdentitySeries,
	maskIdentityUnitCode,
	pickIdentityFields
} from "./athleteIdentityUtils";
import {
	ATHLETE_FIELD_FOCUS_ORDER,
	AthleteFormField,
	AthleteFormFieldErrors,
	AthleteFormValues,
	AthleteIdentityDocumentKind
} from "./athleteFormTypes";

export const updateAthleteFormValue = (
	form: AthleteFormValues,
	key: keyof AthleteFormValues,
	value: string
): AthleteFormValues => {
	let next = value;
	if (key === "note") {
		next = trimToMax(value, ATHLETE_NOTE_MAX_LEN);
	} else if (key === "phone" || key === "parent_phone" || key === "parent2_phone") {
		next = trimToMax(value, ATHLETE_PHONE_INPUT_MAX_LEN);
	} else if (
		key === "birth_date" ||
		key === "parent_birth_date" ||
		key === "parent2_birth_date" ||
		key === "identity_issued_on"
	) {
		next = maskBirthDateInput(value);
	} else if (key === "identity_series") {
		next = maskIdentitySeries(form, value);
	} else if (key === "identity_number") {
		next = maskIdentityNumber(form, value);
	} else if (key === "identity_unit_code") {
		next = maskIdentityUnitCode(trimToMax(value, ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN));
	} else if (key === "identity_issued_by") {
		next = trimToMax(value, ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN);
	} else if (key === "kyokushinQualificationCode") {
		next = value;
	} else {
		next = trimToMax(value, ATHLETE_NAME_MAX_LEN);
	}
	return {...form, [key]: next};
};

/** Создание: при смене типа поля очищаются (макет). */
export const setAthleteIdentityKind = (
	form: AthleteFormValues,
	kind: AthleteIdentityDocumentKind
): AthleteFormValues => ({
	...form,
	...emptyIdentityFields(),
	identity_document_kind: kind
});

/** Редактирование: черновик полей по каждому типу — можно вернуться без потери. */
export const switchAthleteIdentityKind = (
	form: AthleteFormValues,
	kind: AthleteIdentityDocumentKind,
	snapshots: Partial<Record<AthleteIdentityDocumentKind, IdentityFieldsSnapshot>>
): {
	form: AthleteFormValues;
	snapshots: Partial<Record<AthleteIdentityDocumentKind, IdentityFieldsSnapshot>>;
} => {
	const fromKind = form.identity_document_kind;
	const nextSnapshots: Partial<Record<AthleteIdentityDocumentKind, IdentityFieldsSnapshot>> = {
		...snapshots,
		[fromKind]: pickIdentityFields(form)
	};
	const restored = nextSnapshots[kind] ?? emptyIdentityFields();
	return {
		form: {
			...form,
			identity_document_kind: kind,
			...restored
		},
		snapshots: nextSnapshots
	};
};

export const clearAthleteFieldErrorsOnChange = (
	errors: AthleteFormFieldErrors,
	key: keyof AthleteFormValues
): AthleteFormFieldErrors => {
	const fieldKey = key as AthleteFormField;
	if (
		!errors[fieldKey] &&
		!errors.parent_block &&
		!errors.parent2_block &&
		!errors.identity_block
	) {
		return errors;
	}
	const copy = {...errors};
	delete copy[fieldKey];
	if (
		key === "parent_last_name" ||
		key === "parent_first_name" ||
		key === "parent_patronymic" ||
		key === "parent_birth_date" ||
		key === "parent_phone"
	) {
		delete copy.parent_block;
	}
	if (
		key === "parent2_last_name" ||
		key === "parent2_first_name" ||
		key === "parent2_patronymic" ||
		key === "parent2_birth_date" ||
		key === "parent2_phone"
	) {
		delete copy.parent2_block;
	}
	if (
		key === "identity_series" ||
		key === "identity_number" ||
		key === "identity_unit_code" ||
		key === "identity_issued_on" ||
		key === "identity_issued_by" ||
		key === "identity_document_kind"
	) {
		delete copy.identity_block;
	}
	return copy;
};

/** Поля документа и родителей + block-ключи (disclosure «Персональные данные» на детали). */
const ATHLETE_PERSONAL_DATA_FIELDS = ATHLETE_FIELD_FOCUS_ORDER.slice(5, -1);

export const athletePersonalDataErrorsPresent = (errors: AthleteFormFieldErrors): boolean => {
	if (errors.identity_block || errors.parent_block || errors.parent2_block) {
		return true;
	}
	return ATHLETE_PERSONAL_DATA_FIELDS.some(field => Boolean(errors[field]));
};