/** Ввод времени в формате 24 часа (ЧЧ:ММ), без AM/PM. */

export const TIME_24_PLACEHOLDER = "17:00";

const TIME_24_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

export const maskTimeInput = (raw: string): string => {
	const digits = raw.replace(/\D/g, "").slice(0, 4);
	if (digits.length <= 2) return digits;
	return `${digits.slice(0, 2)}:${digits.slice(2)}`;
};

export const normalizeTime24 = (value: string): string | null => {
	const trimmed = value.trim();
	if (!TIME_24_RE.test(trimmed)) return null;
	const match = TIME_24_RE.exec(trimmed);
	if (!match) return null;
	const hours = parseInt(match[1], 10);
	const minutes = parseInt(match[2], 10);
	return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

export const normalizeTime24OnBlur = (value: string): string => {
	const normalized = normalizeTime24(value);
	return normalized ?? value.trim();
};

export const isValidTime24 = (value: string): boolean => normalizeTime24(value) !== null;