export function centsToRublesString(cents?: number | null): string {
	if (cents == null || cents <= 0) return "";
	return String(cents / 100);
}

export function rublesStringToCents(raw: string): number | null {
	const normalized = raw.replace(/\s/g, "").replace(",", ".");
	if (!normalized) return null;
	const value = Number(normalized);
	if (!Number.isFinite(value) || value < 0) return null;
	return Math.round(value * 100);
}