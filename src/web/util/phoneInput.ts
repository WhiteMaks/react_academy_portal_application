/**
 * E.164 ввод — синхронно с go/util/phone_e164.go (нормализация); маска RU UI.
 * Не дублировать фильтры в страницах; импорт отсюда.
 */
const RU_NATIONAL_LEN = 10;
/** E.164: «+» и до 15 цифр (синхронно с Go `AthletePhoneMaxLen` = 16). */
export const PHONE_E164_MAX_DIGITS = 15;

export type PhoneMaskEditResult = {
	value: string;
	selectionStart: number;
	selectionEnd: number;
};

const digitsOnly = (value: string): string => value.replace(/\D/g, "");

/** Российская маска «+7 (999) …» — только полный RU E.164 (+7 + 10 цифр) или набор без «+» / с скобками. */
export const isRuPhoneFieldValue = (value: string): boolean => {
	const trimmed = value.trim();
	if (!trimmed) return true;
	if (/\+7\s*\(/.test(trimmed)) return true;

	const digits = digitsOnly(trimmed);
	if (!digits.length) return /^\s*\+7\s*$/.test(trimmed);

	const e164 = normalizePhoneE164(trimmed);
	if (e164?.startsWith("+7") && e164.length === 12) return true;

	if (/^\s*\+7/.test(trimmed) && digits.startsWith("7") && digits.length <= 11) return true;
	if (!trimmed.includes("+")) return true;

	return false;
};

const canonicalRuDigitStream = (digits: string): string => {
	let d = digits;
	if (!d.length) return "";
	if (d.startsWith("8")) {
		d = `7${d.slice(1)}`;
	}
	if (d.startsWith("7")) {
		const national = d.slice(1).slice(0, RU_NATIONAL_LEN);
		return national.length ? `7${national}` : "";
	}
	const national = d.slice(0, RU_NATIONAL_LEN);
	return national.length ? `7${national}` : "";
};

/** Снимает лишний 0 после +7 при потоке 709… (вставка в поле с префиксом). */
const fixErroneousNationalLeadingZero = (national: string): string => {
	if (national.length === RU_NATIONAL_LEN && national.startsWith("09")) {
		return `9${national.slice(2, 9)}${national.slice(9)}0`;
	}
	return national;
};

/** Только национальная часть (10 цифр), без кода страны. */
export const parseRuNationalDigits = (formatted: string): string => {
	const d = digitsOnly(formatted);
	if (!d.length) return "";
	const ruMask = /\+7/.test(formatted);
	if (ruMask) {
		let national = d.startsWith("8") ? d.slice(1) : d.startsWith("7") ? d.slice(1) : d;
		national = national.slice(0, RU_NATIONAL_LEN);
		return fixErroneousNationalLeadingZero(national);
	}
	if (d.startsWith("8")) return fixErroneousNationalLeadingZero(d.slice(1, 1 + RU_NATIONAL_LEN));
	if (d.startsWith("7")) {
		const national = d.slice(1, 1 + RU_NATIONAL_LEN);
		return fixErroneousNationalLeadingZero(national.length ? national : d.slice(0, RU_NATIONAL_LEN));
	}
	return d.slice(0, RU_NATIONAL_LEN);
};

export const formatRuFromNationalDigits = (national: string): string => {
	const n = digitsOnly(national).slice(0, RU_NATIONAL_LEN);
	if (!n.length) return "";
	return formatRuPhonePartial(`7${n}`);
};

export const nationalDigitIndexFromCursor = (formatted: string, selectionStart: number): number => {
	const digitIndex = countDigitsBefore(formatted, selectionStart);
	if (/\+7/.test(formatted)) return Math.max(0, digitIndex - 1);
	return Math.max(0, Math.min(digitIndex, RU_NATIONAL_LEN));
};

export const countDigitsBefore = (value: string, index: number): number => {
	let count = 0;
	const end = Math.max(0, Math.min(index, value.length));
	for (let i = 0; i < end; i++) {
		if (/\d/.test(value[i])) count++;
	}
	return count;
};

export const cursorAfterDigitCount = (formatted: string, digitCount: number): number => {
	if (!formatted) return 0;
	if (digitCount <= 0) {
		if (formatted.startsWith("+7")) return 2;
		return formatted.startsWith("+") ? 1 : 0;
	}
	let seen = 0;
	for (let i = 0; i < formatted.length; i++) {
		if (/\d/.test(formatted[i])) {
			seen++;
			if (seen === digitCount) return i + 1;
		}
	}
	return formatted.length;
};

/** Группы национальной части: (XXX) XXX XX XX. */
const formatNationalPhoneBlocks = (national: string, maxNational = RU_NATIONAL_LEN): string => {
	const n = national.slice(0, maxNational);
	let out = "";
	if (!n.length) return out;
	out += ` (${n.slice(0, 3)}`;
	if (n.length < 3) return out;
	out += ")";
	const block1 = n.slice(3, 6);
	if (!block1.length) return out;
	out += ` ${block1}`;
	const block2 = n.slice(6, 8);
	if (!block2.length) return out;
	out += ` ${block2}`;
	const block3 = n.slice(8, 10);
	if (!block3.length) return out;
	return `${out} ${block3}`;
};

const sanitizeRuDigitStream = (digits: string): string => {
	if (digits.startsWith("7") && digits.length >= 2) {
		const national = digits.slice(1);
		if (national.startsWith("09")) {
			return `7${fixErroneousNationalLeadingZero(national.slice(0, RU_NATIONAL_LEN))}`.slice(
				0,
				PHONE_E164_MAX_DIGITS
			);
		}
	}
	return digits.slice(0, PHONE_E164_MAX_DIGITS);
};

/** Цифровой поток для маски: RU по умолчанию без «+», иначе как набрано после «+». */
const buildPhoneDigitStream = (value: string, digits: string): string => {
	if (!digits.length) return "";
	if (/^\s*\+/.test(value.trim())) {
		return sanitizeRuDigitStream(digits);
	}
	let d = digits;
	if (d.startsWith("8")) d = `7${d.slice(1)}`;
	else if (!d.startsWith("7")) d = `7${d}`;
	return sanitizeRuDigitStream(d);
};

/**
 * Единая маска: +[код страны растёт слева] (XXX) XXX XX XX — последние ≤10 цифр в скобках.
 */
export const formatPhoneFromDigitStream = (digits: string): string => {
	const d = digits.slice(0, PHONE_E164_MAX_DIGITS);
	if (!d.length) return "+";
	if (d.startsWith("7") && d.length <= 1 + RU_NATIONAL_LEN) {
		if (d.length === 1) return "+7";
		return `+7${formatNationalPhoneBlocks(d.slice(1), 10)}`;
	}
	if (d.length <= 10) {
		return `+${d}`;
	}
	const national = d.slice(-10);
	const country = d.slice(0, d.length - 10);
	return `+${country}${formatNationalPhoneBlocks(national, 10)}`;
};

/** Частичная или полная маска; digits — все цифры номера (без «+»). */
export const formatInternationalPhonePartial = (digits: string): string => formatPhoneFromDigitStream(digits);

/** Частичный или полный RU-номер: digits начинается с 7, до 11 цифр. */
export const formatRuPhonePartial = (digitsWithLeading7: string): string =>
	formatPhoneFromDigitStream(digitsWithLeading7.slice(0, 1 + RU_NATIONAL_LEN));

const clampLen = (value: string, maxLen: number): string =>
	value.length <= maxLen ? value : value.slice(0, maxLen);

/** Маска без учёта каретки (отображение, автозаполнение). */
export const maskPhoneInput = (value: string, maxLen = 36): string => {
	const digits = digitsOnly(value);
	if (digits.length === 0) {
		return /^\s*\+/.test(value) ? "+" : "";
	}
	return clampLen(formatPhoneFromDigitStream(buildPhoneDigitStream(value, digits)), maxLen);
};

/** После change: пересобрать маску и вернуть позицию каретки. */
export const editPhoneMask = (
	inputValue: string,
	selectionStart: number,
	selectionEnd: number,
	maxLen = 36
): PhoneMaskEditResult => {
	const digitsRaw = digitsOnly(inputValue);
	if (!digitsRaw.length) {
		if (/^\s*\+/.test(inputValue)) {
			return {value: "+", selectionStart: 1, selectionEnd: 1};
		}
		return {value: "", selectionStart: 0, selectionEnd: 0};
	}
	const stream = buildPhoneDigitStream(inputValue, digitsRaw);
	const digitIndexBefore = countDigitsBefore(inputValue, selectionStart);
	const value = clampLen(formatPhoneFromDigitStream(stream), maxLen);
	const formattedDigitCount = (value.match(/\d/g) ?? []).length;
	const typingAtEnd =
		selectionStart === selectionEnd &&
		(digitIndexBefore >= digitsRaw.length || selectionStart >= inputValue.length);
	const caretDigits = typingAtEnd
		? formattedDigitCount
		: Math.min(digitIndexBefore, formattedDigitCount);
	const newCursor = cursorAfterDigitCount(value, caretDigits);
	return {value, selectionStart: newCursor, selectionEnd: newCursor};
};

/** Backspace/Delete по скобке/пробелу — удаляем соседнюю цифру. */
export const phoneFieldEditKey = (
	value: string,
	selectionStart: number,
	selectionEnd: number,
	key: "Backspace" | "Delete"
): PhoneMaskEditResult | null => {
	if (selectionStart !== selectionEnd) return null;
	const allDigits = digitsOnly(value);
	const hasPlus = /^\s*\+/.test(value);

	if (key === "Backspace") {
		if (selectionStart === 0) return {value: "", selectionStart: 0, selectionEnd: 0};
		if (/\d/.test(value[selectionStart - 1] ?? "")) return null;
		const digitIndex = countDigitsBefore(value, selectionStart);
		if (digitIndex <= 0) return {value: "+", selectionStart: 1, selectionEnd: 1};
		const arr = allDigits.split("");
		arr.splice(digitIndex - 1, 1);
		const raw = hasPlus ? `+${arr.join("")}` : arr.join("");
		return editPhoneMask(raw, digitIndex - 1, digitIndex - 1);
	}

	if (selectionStart >= value.length) return null;
	if (/\d/.test(value[selectionStart] ?? "")) return null;
	const digitIndex = countDigitsBefore(value, selectionStart);
	if (digitIndex >= allDigits.length) return null;
	const arr = allDigits.split("");
	arr.splice(digitIndex, 1);
	const raw = hasPlus ? `+${arr.join("")}` : arr.join("");
	return editPhoneMask(raw, digitIndex, digitIndex);
};

export const normalizePhoneE164 = (raw: string): string | null => {
	const trimmed = raw.trim();
	const collapsed = trimmed.replace(/[\s\-()]/g, "");
	if (!/^\+[1-9]\d{7,14}$/.test(collapsed)) return null;
	return collapsed;
};

/** Отображение в таблицах и подзаголовках. */
export const formatPhoneDisplay = (raw?: string | null): string => {
	const trimmed = raw?.trim();
	if (!trimmed) return "";
	const e164 = normalizePhoneE164(trimmed);
	if (e164) {
		return formatPhoneFromDigitStream(e164.slice(1));
	}
	const digits = digitsOnly(trimmed);
	if (digits.length >= 10 && (digits.startsWith("7") || digits.startsWith("8"))) {
		return formatPhoneFromDigitStream(sanitizeRuDigitStream(canonicalRuDigitStream(digits)));
	}
	return trimmed;
};

/** Значение в поле формы после GET (E.164 → маска). */
export const formatPhoneForForm = (raw: string): string => {
	const fromE164 = formatPhoneDisplay(raw);
	if (fromE164) return fromE164;
	return maskPhoneInput(raw);
};