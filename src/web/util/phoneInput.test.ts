import {
	cursorAfterDigitCount,
	formatRuFromNationalDigits,
	editPhoneMask,
	formatPhoneDisplay,
	formatPhoneForForm,
	formatRuPhonePartial,
	isRuPhoneFieldValue,
	maskPhoneInput,
	normalizePhoneE164,
	phoneFieldEditKey
} from "./phoneInput";

describe("maskPhoneInput", () => {
	it("formats 10-digit mobile 9123456780", () => {
		expect(maskPhoneInput("9123456780")).toBe("+7 (912) 345 67 80");
	});

	it("places caret after national digits when first key is 9", () => {
		const formatted = formatRuFromNationalDigits("9");
		expect(formatted).toBe("+7 (9");
		expect(cursorAfterDigitCount(formatted, 2)).toBe(formatted.length);
	});

	it("editPhoneMask keeps caret at end when typing 9", () => {
		const edited = editPhoneMask("9", 1, 1);
		expect(edited.value).toBe("+7 (9");
		expect(edited.selectionStart).toBe(edited.value.length);
	});

	it("types 9 then 87 appends to national (PhoneTextField logic)", () => {
		let national = "";
		let formatted = "";
		const typeAtEnd = (data: string) => {
			const insertAt = formatted.length === 0 || true ? national.length : 0;
			national = national.slice(0, insertAt) + data + national.slice(insertAt);
			formatted = formatRuFromNationalDigits(national);
		};
		typeAtEnd("9");
		typeAtEnd("8");
		typeAtEnd("7");
		expect(formatted).toBe("+7 (987)");
		expect(national).toBe("987");
	});

	it("fixes 709… digit stream from masked prefix", () => {
		expect(maskPhoneInput("70912345678")).toBe("+7 (912) 345 67 80");
		expect(maskPhoneInput("+7 (091) 234 56 78")).toBe("+7 (912) 345 67 80");
	});

	it("formats 11 digits starting with 7", () => {
		expect(maskPhoneInput("79991234567")).toBe("+7 (999) 123 45 67");
	});

	it("formats 10 digits starting with 9 without leading 7", () => {
		expect(maskPhoneInput("9991234567")).toBe("+7 (999) 123 45 67");
	});

	it("normalizes leading 8", () => {
		expect(maskPhoneInput("89991234567")).toBe("+7 (999) 123 45 67");
	});

	it("builds partial mask while typing", () => {
		expect(maskPhoneInput("799")).toBe("+7 (99");
		expect(maskPhoneInput("7999123")).toBe("+7 (999) 123");
	});

	it("types 9123456780 sequentially in formatted field", () => {
		let value = "";
		for (const ch of "9123456780") {
			const probe = value + ch;
			value = editPhoneMask(probe, probe.length, probe.length).value;
		}
		expect(value).toBe("+7 (912) 345 67 80");
	});
});

describe("editPhoneMask", () => {
	it("places caret by digit index, not at end", () => {
		const value = "+7 (999) 999 99 99";
		const cursor = cursorAfterDigitCount(value, 4);
		const edited = editPhoneMask(value, cursor, cursor);
		expect(edited.value).toBe(value);
		expect(edited.selectionStart).toBe(cursor);
		expect(edited.selectionStart).toBeLessThan(value.length - 5);
	});

	it("clears field when all digits removed", () => {
		expect(editPhoneMask("", 0, 0)).toEqual({value: "", selectionStart: 0, selectionEnd: 0});
	});
});

describe("phoneFieldEditKey", () => {
	it("backspace on closing paren removes last digit in group", () => {
		const value = "+7 (991)";
		const cursor = value.length;
		const edited = phoneFieldEditKey(value, cursor, cursor, "Backspace");
		expect(edited?.value).toBe("+7 (99");
	});

	it("backspace through formatting from end shrinks to empty", () => {
		let v = "+7 (999) 123 45 67";
		for (let i = 0; i < 20; i++) {
			const cursor = v.length;
			const key =
				cursor > 0 && !/\d/.test(v[cursor - 1]) ? phoneFieldEditKey(v, cursor, cursor, "Backspace") : null;
			if (key) {
				v = key.value;
				continue;
			}
			if (v.length === 0) break;
			const digits = v.replace(/\D/g, "").slice(0, -1);
			v = digits.length <= 1 ? "" : maskPhoneInput(digits);
		}
		expect(v).toBe("");
	});
});

describe("normalizePhoneE164", () => {
	it("accepts formatted RU number", () => {
		expect(normalizePhoneE164("+7 (999) 123 45 67")).toBe("+79991234567");
	});
});

describe("formatPhoneDisplay", () => {
	it("formats stored E.164", () => {
		expect(formatPhoneDisplay("+79991234567")).toBe("+7 (999) 123 45 67");
	});

	it("formats compact digits in list", () => {
		expect(formatPhoneDisplay("+79271002132")).toBe("+7 (927) 100 21 32");
	});
});

describe("formatPhoneForForm", () => {
	it("maps API value to input mask", () => {
		expect(formatPhoneForForm("+79001234567")).toBe("+7 (900) 123 45 67");
	});
});

describe("formatRuPhonePartial", () => {
	it("returns +7 when no national digits", () => {
		expect(formatRuPhonePartial("7")).toBe("+7");
	});
});

describe("international E.164 input", () => {
	it("does not force RU mask on overlong +7", () => {
		expect(maskPhoneInput("+7920868626384")).toBe("+792 (086) 862 63 84");
		expect(isRuPhoneFieldValue("+7920868626384")).toBe(false);
		expect(formatPhoneDisplay("+7920868626384")).toBe("+792 (086) 862 63 84");
	});

	it("formats Ukraine +380… with spacing", () => {
		expect(maskPhoneInput("+380501234567")).toBe("+38 (050) 123 45 67");
		expect(isRuPhoneFieldValue("+380501234567")).toBe(false);
		expect(formatPhoneDisplay("+380501234567")).toBe("+38 (050) 123 45 67");
	});

	it("allows typing + then foreign country code", () => {
		let v = editPhoneMask("+", 1, 1).value;
		expect(v).toBe("+");
		v = editPhoneMask("+3", 2, 2).value;
		expect(v).toBe("+3");
		v = editPhoneMask("+380501234567", 13, 13).value;
		expect(v).toBe("+38 (050) 123 45 67");
	});

	it("grows +xxx country prefix for Belgium-style numbers", () => {
		expect(maskPhoneInput("+3249999999999")).toBe("+324 (999) 999 99 99");
		expect(maskPhoneInput("+3249999999999")).not.toBe("+32 (499) 999 99 99 9");
	});
});