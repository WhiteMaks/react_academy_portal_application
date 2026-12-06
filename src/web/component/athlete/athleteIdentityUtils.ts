import {
	ATHLETE_IDENTITY_CERTIFICATE_NUMBER_LEN,
	ATHLETE_IDENTITY_PASSPORT_NUMBER_LEN,
	ATHLETE_IDENTITY_PASSPORT_SERIES_LEN,
	ATHLETE_IDENTITY_SERIES_MAX_LEN,
	ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN,
	trimToMax
} from "../../../api/constants/athleteFieldLimits";
import {
	isBirthDateNotAfterToday,
	parseIsoDate,
	validateRuDateMask
} from "../../util/athleteDisplay";
import {AthleteFormValues, AthleteIdentityDocumentKind} from "./athleteFormTypes";

export const IDENTITY_KIND_PASSPORT: AthleteIdentityDocumentKind = "passport";
export const IDENTITY_KIND_BIRTH_CERTIFICATE: AthleteIdentityDocumentKind = "birth_certificate";

const PASSPORT_SERIES_RE = /^\d{4}$/;
const SIX_DIGITS_RE = /^\d{6}$/;
const UNIT_CODE_RE = /^\d{3}-\d{3}$/;

export const IDENTITY_PARTIAL_BANNER = "Заполните все поля документа.";
export const IDENTITY_ISSUED_FUTURE_MSG = "Дата выдачи не может быть позже сегодня";
export const IDENTITY_ISSUED_FUTURE_CREATE_MSG = "Дата выдачи не может быть в будущем";
export const IDENTITY_ISSUED_BEFORE_BIRTH_MSG = "Дата выдачи не может быть раньше даты рождения";
export const IDENTITY_PASSPORT_SERIES_MSG = "Серия паспорта — только 4 цифры";
export const IDENTITY_UNIT_CODE_MSG = "Формат кода: 000-000";
export const IDENTITY_NUMBER_REQUIRED_MSG = "Укажите номер документа";
export const IDENTITY_SERIES_REQUIRED_MSG = "Укажите серию";
export const IDENTITY_ISSUED_BY_REQUIRED_MSG = "Укажите, кем выдан";
export const IDENTITY_UNIT_CODE_REQUIRED_MSG = "Укажите код подразделения";
export const IDENTITY_ISSUED_ON_REQUIRED_MSG = "Укажите дату выдачи";
export const IDENTITY_COPY_SUCCESS = "Реквизиты скопированы в буфер обмена";

const identityValueFields = (form: AthleteFormValues): string[] => [
	form.identity_series,
	form.identity_number,
	form.identity_issued_on,
	form.identity_issued_by,
	form.identity_unit_code
];

export const identityBlockFilled = (form: AthleteFormValues): boolean =>
	identityValueFields(form).some(v => v.trim().length > 0);

export const identityBlockComplete = (form: AthleteFormValues): boolean => {
	if (!identityBlockFilled(form)) return false;
	return (
		form.identity_series.trim().length > 0 &&
		form.identity_number.trim().length > 0 &&
		form.identity_issued_on.trim().length > 0 &&
		form.identity_issued_by.trim().length > 0 &&
		(form.identity_document_kind !== IDENTITY_KIND_PASSPORT || form.identity_unit_code.trim().length > 0)
	);
};

export const maskIdentityDigits = (value: string, maxLen: number): string =>
	value.replace(/\D/g, "").slice(0, maxLen);

export const maskIdentityUnitCode = (value: string): string => {
	const digits = value.replace(/\D/g, "").slice(0, 6);
	if (digits.length <= 3) return digits;
	return `${digits.slice(0, 3)}-${digits.slice(3)}`;
};

export const maskIdentitySeries = (form: AthleteFormValues, value: string): string => {
	if (form.identity_document_kind === IDENTITY_KIND_PASSPORT) {
		return maskIdentityDigits(value, ATHLETE_IDENTITY_PASSPORT_SERIES_LEN);
	}
	return trimToMax(value, ATHLETE_IDENTITY_SERIES_MAX_LEN);
};

export const maskIdentityNumber = (form: AthleteFormValues, value: string): string => {
	const max =
		form.identity_document_kind === IDENTITY_KIND_PASSPORT
			? ATHLETE_IDENTITY_PASSPORT_NUMBER_LEN
			: ATHLETE_IDENTITY_CERTIFICATE_NUMBER_LEN;
	return maskIdentityDigits(value, max);
};

export type IdentityFieldsSnapshot = Pick<
	AthleteFormValues,
	"identity_series" | "identity_number" | "identity_issued_on" | "identity_issued_by" | "identity_unit_code"
>;

export const emptyIdentityFields = (): IdentityFieldsSnapshot => ({
	identity_series: "",
	identity_number: "",
	identity_issued_on: "",
	identity_issued_by: "",
	identity_unit_code: ""
});

export const pickIdentityFields = (form: AthleteFormValues): IdentityFieldsSnapshot => ({
	identity_series: form.identity_series,
	identity_number: form.identity_number,
	identity_issued_on: form.identity_issued_on,
	identity_issued_by: form.identity_issued_by,
	identity_unit_code: form.identity_unit_code
});

export const validateIdentityIssuedOn = (
	mask: string,
	athleteBirthMask: string,
	futureErrorMsg: string = IDENTITY_ISSUED_FUTURE_MSG
): {iso: string | null; error?: string} => {
	const trimmed = mask.trim();
	if (!trimmed) {
		return {iso: null, error: IDENTITY_ISSUED_ON_REQUIRED_MSG};
	}
	const date = validateRuDateMask(trimmed);
	if (date.error || !date.iso) {
		return {iso: null, error: date.error ?? IDENTITY_ISSUED_ON_REQUIRED_MSG};
	}
	if (!isBirthDateNotAfterToday(date.iso)) {
		return {iso: null, error: futureErrorMsg};
	}
	const birth = validateRuDateMask(athleteBirthMask.trim());
	if (birth.iso) {
		const issued = parseIsoDate(date.iso);
		const birthDate = parseIsoDate(birth.iso);
		if (issued && birthDate && issued.getTime() < birthDate.getTime()) {
			return {iso: null, error: IDENTITY_ISSUED_BEFORE_BIRTH_MSG};
		}
	}
	return {iso: date.iso};
};

export const validateIdentitySeries = (
	form: AthleteFormValues,
	series: string,
	tooLongMsg: (max: number) => string
): string | undefined => {
	const trimmed = series.trim();
	if (!trimmed) return IDENTITY_SERIES_REQUIRED_MSG;
	if (form.identity_document_kind === IDENTITY_KIND_PASSPORT) {
		if (!PASSPORT_SERIES_RE.test(trimmed)) return IDENTITY_PASSPORT_SERIES_MSG;
		return undefined;
	}
	if (trimmed.length > ATHLETE_IDENTITY_SERIES_MAX_LEN) {
		return tooLongMsg(ATHLETE_IDENTITY_SERIES_MAX_LEN);
	}
	return undefined;
};

export const validateIdentityNumber = (form: AthleteFormValues, number: string): string | undefined => {
	const trimmed = number.trim();
	if (!trimmed) return IDENTITY_NUMBER_REQUIRED_MSG;
	if (!SIX_DIGITS_RE.test(trimmed)) {
		return form.identity_document_kind === IDENTITY_KIND_PASSPORT
			? "Номер паспорта — 6 цифр"
			: "Номер свидетельства — 6 цифр";
	}
	return undefined;
};

export const validateIdentityUnitCode = (form: AthleteFormValues, unitCode: string): string | undefined => {
	if (form.identity_document_kind !== IDENTITY_KIND_PASSPORT) return undefined;
	const trimmed = unitCode.trim();
	if (!trimmed) return IDENTITY_UNIT_CODE_REQUIRED_MSG;
	if (!UNIT_CODE_RE.test(trimmed) || trimmed.length > ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN) {
		return IDENTITY_UNIT_CODE_MSG;
	}
	return undefined;
};

const identityDocumentTypeLabel = (kind: AthleteIdentityDocumentKind): string =>
	kind === IDENTITY_KIND_PASSPORT ? "Паспорт гражданина РФ" : "Свидетельство о рождении";

export const formatIdentityCopyText = (form: AthleteFormValues): string | null => {
	if (!identityBlockComplete(form)) return null;
	const lines = [
		identityDocumentTypeLabel(form.identity_document_kind),
		`Серия: ${form.identity_series.trim()}`,
		`Номер: ${form.identity_number.trim()}`,
		`Дата выдачи: ${form.identity_issued_on.trim()}`,
		`Кем выдан: ${form.identity_issued_by.trim()}`
	];
	if (form.identity_document_kind === IDENTITY_KIND_PASSPORT) {
		lines.push(`Код подразделения: ${form.identity_unit_code.trim()}`);
	}
	return lines.join("\n");
};

export const copyIdentityToClipboard = async (text: string): Promise<void> => {
	if (navigator.clipboard?.writeText) {
		await navigator.clipboard.writeText(text);
		return;
	}
	const area = document.createElement("textarea");
	area.value = text;
	area.setAttribute("readonly", "");
	area.style.position = "fixed";
	area.style.left = "-9999px";
	document.body.appendChild(area);
	area.select();
	const ok = document.execCommand("copy");
	document.body.removeChild(area);
	if (!ok) {
		throw new Error("copy failed");
	}
};