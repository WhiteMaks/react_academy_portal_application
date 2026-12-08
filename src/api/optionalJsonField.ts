/**
 * Go `json:"field,omitempty"` on pointers — absent key, not `"field": null`.
 * Runtime guards must accept `undefined` for optional scalars.
 */

export const isOptionalNullableString = (value: unknown): boolean =>
	value === undefined || value === null || typeof value === "string";

export const isOptionalNullableNumber = (value: unknown): boolean =>
	value === undefined || value === null || typeof value === "number";

export const isOptionalNullableBoolean = (value: unknown): boolean =>
	value === undefined || value === null || typeof value === "boolean";

/** Normalize omitted / null / blank optional string to `null` for UI state. */
export const coalesceOptionalString = (value: string | null | undefined): string | null => {
	if (value === undefined || value === null) return null;
	const trimmed = value.trim();
	return trimmed === "" ? null : trimmed;
};