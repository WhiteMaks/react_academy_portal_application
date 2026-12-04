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
import {
	AthleteFormFieldErrors,
	AthleteFormValues,
	PARENT2_PARTIAL_BANNER,
	PARENT_PARTIAL_BANNER
} from "./athleteFormTypes";
import {isKyokushinQualificationCode} from "../../../api/constants/kyokushinQualifications";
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

const applyKyokushinQualification = (
	body: PostAthleteV1Request,
	form: AthleteFormValues,
	includeNullableOnUpdate: boolean
): void => {
	const raw = form.kyokushinQualificationCode.trim();
	if (raw) {
		if (isKyokushinQualificationCode(raw)) {
			body.kyokushin_qualification_code = raw;
		}
		return;
	}
	if (includeNullableOnUpdate) {
		body.kyokushin_qualification_code = null;
	}
};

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

type ParentBlockSnapshot = {
	last_name: string;
	first_name: string;
	patronymic: string;
	birth_date: string;
	phone: string;
};

const snapshotParentBlock = (form: AthleteFormValues, block: "parent" | "parent2"): ParentBlockSnapshot =>
	block === "parent"
		? {
				last_name: form.parent_last_name,
				first_name: form.parent_first_name,
				patronymic: form.parent_patronymic,
				birth_date: form.parent_birth_date,
				phone: form.parent_phone
			}
		: {
				last_name: form.parent2_last_name,
				first_name: form.parent2_first_name,
				patronymic: form.parent2_patronymic,
				birth_date: form.parent2_birth_date,
				phone: form.parent2_phone
			};

const validateParentBlock = (
	form: AthleteFormValues,
	block: "parent" | "parent2",
	errors: AthleteFormFieldErrors
): {complete: boolean; birthIso?: string} => {
	const fields = snapshotParentBlock(form, block);
	const any = parentBlockFilled(fields);
	const all = parentBlockComplete(fields);
	const blockKey = block === "parent" ? "parent_block" : "parent2_block";
	const banner = block === "parent" ? PARENT_PARTIAL_BANNER : PARENT2_PARTIAL_BANNER;
	const prefix = block === "parent" ? "parent" : "parent2";

	if (any && !all) {
		errors[blockKey] = banner;
	}

	let birth = validateBirthDateMask("");
	if (!all) {
		return {complete: false};
	}

	birth = validateBirthDateMask(fields.birth_date);
	const birthKey = `${prefix}_birth_date` as keyof AthleteFormFieldErrors;
	if (birth.error) {
		errors[birthKey] = birth.error;
	}

	const phoneRaw = fields.phone.trim();
	const phoneKey = `${prefix}_phone` as keyof AthleteFormFieldErrors;
	if (!phoneRaw) {
		errors[phoneKey] = "Укажите номер с «+» и кодом страны";
	} else if (!normalizePhoneE164(fields.phone)) {
		errors[phoneKey] = "Укажите номер с «+» и кодом страны";
	}

	const last = fields.last_name.trim();
	const lastKey = `${prefix}_last_name` as keyof AthleteFormFieldErrors;
	if (!last) {
		errors[lastKey] = "Укажите фамилию";
	} else if (tooLong(last, ATHLETE_NAME_MAX_LEN)) {
		errors[lastKey] = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
	}

	const first = fields.first_name.trim();
	const firstKey = `${prefix}_first_name` as keyof AthleteFormFieldErrors;
	if (!first) {
		errors[firstKey] = "Укажите имя";
	} else if (tooLong(first, ATHLETE_NAME_MAX_LEN)) {
		errors[firstKey] = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
	}

	const patronymic = fields.patronymic.trim();
	const patronymicKey = `${prefix}_patronymic` as keyof AthleteFormFieldErrors;
	if (patronymic && tooLong(patronymic, ATHLETE_NAME_MAX_LEN)) {
		errors[patronymicKey] = ATHLETE_FIELD_TOO_LONG_MSG(ATHLETE_NAME_MAX_LEN);
	}

	return {complete: true, birthIso: birth.iso ?? undefined};
};

const applyFilledParentBlock = (
	body: PostAthleteV1Request,
	block: "parent" | "parent2",
	fields: ParentBlockSnapshot,
	birthIso: string
): void => {
	const last = fields.last_name.trim();
	const first = fields.first_name.trim();
	const patronymic = fields.patronymic.trim();
	const phone = normalizePhoneE164(fields.phone) as string;
	if (block === "parent") {
		body.parent_last_name = last;
		body.parent_first_name = first;
		if (patronymic) body.parent_patronymic = patronymic;
		body.parent_birth_date = birthIso;
		body.parent_phone = phone;
		return;
	}
	body.parent2_last_name = last;
	body.parent2_first_name = first;
	if (patronymic) body.parent2_patronymic = patronymic;
	body.parent2_birth_date = birthIso;
	body.parent2_phone = phone;
};

const applyEmptyParentBlock = (body: PostAthleteV1Request, block: "parent" | "parent2"): void => {
	if (block === "parent") {
		body.parent_last_name = null;
		body.parent_first_name = null;
		body.parent_patronymic = null;
		body.parent_birth_date = null;
		body.parent_phone = null;
		return;
	}
	body.parent2_last_name = null;
	body.parent2_first_name = null;
	body.parent2_patronymic = null;
	body.parent2_birth_date = null;
	body.parent2_phone = null;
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

	const parentResult = validateParentBlock(form, "parent", errors);
	const parent2Result = validateParentBlock(form, "parent2", errors);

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

	const clearOptionalBlocks = Boolean(options?.clearEmptyIdentityOnUpdate);
	if (parentResult.complete && parentResult.birthIso) {
		applyFilledParentBlock(body, "parent", snapshotParentBlock(form, "parent"), parentResult.birthIso);
	} else if (clearOptionalBlocks) {
		applyEmptyParentBlock(body, "parent");
	}

	if (parent2Result.complete && parent2Result.birthIso) {
		applyFilledParentBlock(body, "parent2", snapshotParentBlock(form, "parent2"), parent2Result.birthIso);
	} else {
		applyEmptyParentBlock(body, "parent2");
	}

	if (identityAll && identityIssuedIso) {
		applyFilledIdentity(body, form, identityIssuedIso);
	} else {
		applyEmptyIdentity(body, Boolean(options?.clearEmptyIdentityOnUpdate));
	}

	applyKyokushinQualification(body, form, Boolean(options?.clearEmptyIdentityOnUpdate));

	return {ok: true, body};
};