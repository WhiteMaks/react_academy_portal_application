import {
	familyMemberSlotCents,
	familyMonthlyDuePerMonthCents
} from "./familyMonthlyDueCents";
import {familyPaymentSlotsBreakdownLine} from "./familyPaymentPreviewDisplay";

describe("familyMonthlyDueCents", () => {
	const monthly = 500_000;
	const discount = 100_000;

	it("matches epic examples per month", () => {
		expect(familyMonthlyDuePerMonthCents(monthly, discount, 2)).toBe(900_000);
		expect(familyMonthlyDuePerMonthCents(monthly, discount, 3)).toBe(1_300_000);
		expect(familyMonthlyDuePerMonthCents(monthly, discount, 4)).toBe(1_700_000);
	});

	it("floors negative slots", () => {
		expect(familyMemberSlotCents(300_000, 100_000, 1)).toBe(200_000);
		expect(familyMonthlyDuePerMonthCents(300_000, 100_000, 5)).toBe(1_100_000);
	});

	it("formats breakdown line", () => {
		const nbsp = "\u00a0";
		expect(familyPaymentSlotsBreakdownLine(monthly, discount, 4)).toBe(
			`5${nbsp}000${nbsp}₽ + 4${nbsp}000${nbsp}₽ + 4${nbsp}000${nbsp}₽ + 4${nbsp}000${nbsp}₽`
		);
	});
});