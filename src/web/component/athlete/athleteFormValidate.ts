import PostAthleteV1Request from "../../../api/models/athlete/PostAthleteV1Request";
import {
	ATHLETE_FIELD_TOO_LONG_MSG,
	ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN,
	ATHLETE_NAME_MAX_LEN,
	ATHLETE_NOTE_MAX_LEN
} from "../../../api/constants/athleteFieldLimits";
import {
	normalizePhoneE164,
	parentBlockComplete,
	parentBlockFilled,
	validateBirthDateMask
} from "../../util/athleteDisplay";
import {AthleteFormFieldErrors, AthleteFormValues} from "./athleteFormTypes";
import {
	IDENTITY_ISSUED_FUTURE_CREATE_MSG,
	IDENTITY_ISSUED_FUTURE_MSG,
	IDENTITY_KIND_PASSPORT,
	IDENTITY_PARTIAL_BANNER,
	identityBlockComplete,
	identityBlockFilled,
	validateIdentityIssuedOn,
	validateIdentityNumber,
	validateIdentitySeries,
	validateIdentityUnitCode
} from "./athleteIdentityUtils";

const tooLong = (value: string, max: number) => value.trim().length > max;

export type AthleteFormValidateOptions = {
	/** PUT: пустой блок документа — явные null в JSON для сброса на сервере. */
	clearEmptyIdentityOnUpdate?: boolean;
};

export type AthleteFormValidateResult =
	| {ok: true; body: PostAthleteV1Request}
	| {ok: false; errors: AthleteFormFieldErrors};

const applyEmptyIdentity = (
	body: PostAthleteV1Request,
	clearEmptyOnUpdate: boolean
): void => {
	if (clearEmptyOnUpdate) {
		body.identity_document_kind = null;
		body.identity_series = null;
		body.identity_number = null;
		body.identity_issued_on = null;
		body.identity_issued_by = null;
		body.identity_unit_code = null;
	}
};

const applyFilledIdentity = (body: PostAthleteV1Request, form: AthleteFormValues, issuedIso: string): void => {
	body.identity_document_kind = form.identity_document_kind;
	body.identity_series = form.identity_series.trim();
	body.identity_number = form.identity_number.trim();
	body.identity_issued_on = issuedIso;
	body.identity_issued_by = form.identity_issued_by.trim();
	if (form.identity_document_kind === IDENTITY_KIND_PASSPORT) {
		body.identity_unit_code = form.identity_unit_code.trim();
	} else {
		body.identity_unit_code = null;
	}
};

export const validateAthleteForm = (
	form: AthleteFormValues,
	options?: AthleteFormValidateOptions
): AthleteFormValidateResult => {
	const errors: AthleteFormFieldErrors = {};
	const lastName = form.last_name.trim();
	const firstName = form.first_name.trim();
	if (!lastName) errors.last_name = "Укажите фамилию";
	else if (tooLong(lastName, ATHLETE_NAME_MAX_LEN)) {
		errors.last_name = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
	}
	if (!firstName) errors.first_name = "Укажите имя";
	else if (tooLong(firstName, ATHLETE_NAME_MAX_LEN)) {
		errors.first_name = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
	}
	const patronymic = form.patronymic.trim();
	if (patronymic && tooLong(patronymic, ATHLETE_NAME_MAX_LEN)) {
		errors.patronymic = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
	}

	const athleteBirth = validateBirthDateMask(form.birth_date);
	if (athleteBirth.error) errors.birth_date = athleteBirth.error;
	const phoneRaw = form.phone.trim();
	const phone = normalizePhoneE164(form.phone);
	if (!phoneRaw) errors.phone = "Укажите номер с «+» и кодом страны";
	else if (!phone) errors.phone = "Укажите номер с «+» и кодом страны";

	const identityAny = identityBlockFilled(form);
	const identityAll = identityBlockComplete(form);
	if (identityAny && !identityAll) {
		errors.identity_block = IDENTITY_PARTIAL_BANNER;
	}
	let identityIssuedIso: string | null = null;
	if (identityAll) {
		const seriesError = validateIdentitySeries(form, form.identity_series, ATHLETE_FIELD_TOO_LONG_MSG);
		if (seriesError) errors.identity_series = seriesError;
		const numberError = validateIdentityNumber(form, form.identity_number);
		if (numberError) errors.identity_number = numberError;
		const unitError = validateIdentityUnitCode(form, form.identity_unit_code);
		if (unitError) errors.identity_unit_code = unitError;
		const issuedFutureMsg = options?.clearEmptyIdentityOnUpdate
			? IDENTITY_ISSUED_FUTURE_MSG
			: IDENTITY_ISSUED_FUTURE_CREATE_MSG;
		const issued = validateIdentityIssuedOn(
			form.identity_issued_on,
			form.birth_date,
			issuedFutureMsg
		);
		if (issued.error) errors.identity_issued_on = issued.error;
		else identityIssuedIso = issued.iso;
		const issuedBy = form.identity_issued_by.trim();
		if (!issuedBy) errors.identity_issued_by = "Укажите, кем выдан";
		else if (tooLong(issuedBy, ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN)) {
			errors.identity_issued_by = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN);
		}
	}

	const parentFields = {
		parent_last_name: form.parent_last_name,
		parent_first_name: form.parent_first_name,
		parent_patronymic: form.parent_patronymic,
		parent_birth_date: form.parent_birth_date,
		parent_phone: form.parent_phone
	};
	const parentAny = parentBlockFilled(parentFields);
	const parentAll = parentBlockComplete(parentFields);
	if (parentAny && !parentAll) {
		errors.parent_block = "Заполните все поля родителя или оставьте блок пустым";
	}
	let parentBirth = validateBirthDateMask("");
	if (parentAll) {
		parentBirth = validateBirthDateMask(form.parent_birth_date);
		if (parentBirth.error) errors.parent_birth_date = parentBirth.error;
		const parentPhoneRaw = form.parent_phone.trim();
		if (!parentPhoneRaw) {
			errors.parent_phone = "Укажите номер с «+» и кодом страны";
		} else if (!normalizePhoneE164(form.parent_phone)) {
			errors.parent_phone = "Укажите номер с «+» и кодом страны";
		}
		const parentLast = form.parent_last_name.trim();
		if (!parentLast) errors.parent_last_name = "Укажите фамилию";
		else if (tooLong(parentLast, ATHLETE_NAME_MAX_LEN)) {
			errors.parent_last_name = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
		}
		const parentFirst = form.parent_first_name.trim();
		if (!parentFirst) errors.parent_first_name = "Укажите имя";
		else if (tooLong(parentFirst, ATHLETE_NAME_MAX_LEN)) {
			errors.parent_first_name = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
		}
		const parentPatronymic = form.parent_patronymic.trim();
		if (parentPatronymic && tooLong(parentPatronymic, ATHLETE_NAME_MAX_LEN)) {
			errors.parent_patronymic = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
		}
	}

	const note = form.note.trim();
	if (note && tooLong(note, ATHLETE_NOTE_MAX_LEN)) {
		errors.note = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NOTE_MAX_LEN);
	}

	if (Object.keys(errors).length > 0) {
		return {ok: false, errors};
	}

	const body: PostAthleteV1Request = {
		last_name: lastName,
		first_name: firstName,
		birth_date: athleteBirth.iso as string,
		phone: phone as string
	};
	if (patronymic) body.patronymic = patronymic;
	if (note) body.note = note;

	if (parentAll) {
		body.parent_last_name = form.parent_last_name.trim();
		body.parent_first_name = form.parent_first_name.trim();
		const pp = form.parent_patronymic.trim();
		if (pp) body.parent_patronymic = pp;
		body.parent_birth_date = parentBirth.iso as string;
		body.parent_phone = normalizePhoneE164(form.parent_phone) as string;
	}

	if (identityAll && identityIssuedIso) {
		applyFilledIdentity(body, form, identityIssuedIso);
	} else {
		applyEmptyIdentity(body, Boolean(options?.clearEmptyIdentityOnUpdate));
	}

	return {ok: true, body};
};