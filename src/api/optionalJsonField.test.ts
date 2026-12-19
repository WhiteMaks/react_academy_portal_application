import {
	coalesceOptionalString,
	isOptionalNullableNumber,
	isOptionalNullableString
} from "./optionalJsonField";

describe("optionalJsonField", () => {
	describe("isOptionalNullableString", () => {
		it("accepts omitted, null, and string (Go omitempty)", () => {
			expect(isOptionalNullableString(undefined)).toBe(true);
			expect(isOptionalNullableString(null)).toBe(true);
			expect(isOptionalNullableString("+79001234567")).toBe(true);
			expect(isOptionalNullableString("")).toBe(true);
		});

		it("rejects non-strings", () => {
			expect(isOptionalNullableString(0)).toBe(false);
			expect(isOptionalNullableString({})).toBe(false);
		});
	});

	describe("isOptionalNullableNumber", () => {
		it("accepts omitted and number", () => {
			expect(isOptionalNullableNumber(undefined)).toBe(true);
			expect(isOptionalNullableNumber(null)).toBe(true);
			expect(isOptionalNullableNumber(3)).toBe(true);
		});
	});

	describe("coalesceOptionalString", () => {
		it("maps absent and blank to null", () => {
			expect(coalesceOptionalString(undefined)).toBeNull();
			expect(coalesceOptionalString(null)).toBeNull();
			expect(coalesceOptionalString("   ")).toBeNull();
		});

		it("trims non-empty values", () => {
			expect(coalesceOptionalString(" +7900 ")).toBe("+7900");
		});
	});
});