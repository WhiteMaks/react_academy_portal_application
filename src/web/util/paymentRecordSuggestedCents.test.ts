import {
	billingMultiplierPricePreview,
	ROUND_TO_HUNDREDS_HALF_STEP_CENTS,
	ROUND_TO_HUNDREDS_STEP_CENTS,
	roundScaledTariffUnitCents,
	suggestedPaymentRecordCents
} from "./paymentRecordSuggestedCents";
import AthleteBillingProfileV1Response from "../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../api/models/payments/GroupPricingV1Response";
import PaymentOverviewAthleteV1 from "../../api/models/payments/PaymentOverviewAthleteV1";

const baseProfile: AthleteBillingProfileV1Response = {
	athlete_id: 1,
	billing_mode: "monthly",
	tariff_override: "multiplier",
	group_price_multiplier: 0.8,
	round_tariff_to_hundreds: true,
	is_exempt: false,
	training_access_when_in_debt: "deny",
	updated_at: "2026-01-01T00:00:00Z"
};

const pricing: GroupPricingV1Response = {
	group_id: 1,
	monthly_default_cents: 480_000,
	session_default_cents: 40_000,
	sessions_per_month: 12,
	family_discount_cents: 100_000,
	effective_from: "2026-01-01",
	updated_at: "2026-01-01T00:00:00Z"
};

const athleteRow = {athlete_id: 1} as PaymentOverviewAthleteV1;

describe("roundScaledTariffUnitCents", () => {
	it("returns unit unchanged when flag off", () => {
		expect(roundScaledTariffUnitCents(384_000, false)).toBe(384_000);
	});

	it("rounds 3840 ₽ down to 3800 ₽ (epic)", () => {
		expect(roundScaledTariffUnitCents(384_000, true)).toBe(380_000);
	});

	it("rounds 3860 ₽ up to 3900 ₽ (epic)", () => {
		expect(roundScaledTariffUnitCents(386_000, true)).toBe(390_000);
	});

	it("enforces minimum 100 ₽ after rounding", () => {
		expect(roundScaledTariffUnitCents(5_000, true)).toBe(ROUND_TO_HUNDREDS_STEP_CENTS);
	});

	it("rounds remainder exactly 50 ₽ down (client favor)", () => {
		const scaled = ROUND_TO_HUNDREDS_STEP_CENTS + ROUND_TO_HUNDREDS_HALF_STEP_CENTS;
		expect(roundScaledTariffUnitCents(scaled, true)).toBe(ROUND_TO_HUNDREDS_STEP_CENTS);
	});
});

describe("billingMultiplierPricePreview", () => {
	it("shows monthly and session without rounding flag", () => {
		const profile = {...baseProfile, round_tariff_to_hundreds: false};
		const preview = billingMultiplierPricePreview(profile, pricing);
		expect(preview.visible).toBe(true);
		expect(preview.monthly?.finalCents).toBe(384_000);
		expect(preview.session?.finalCents).toBe(32_000);
		expect(preview.monthly?.breakdown).toBeNull();
	});

	it("shows rounded breakdown when rounding on", () => {
		const preview = billingMultiplierPricePreview(baseProfile, pricing);
		expect(preview.monthly?.finalCents).toBe(380_000);
		expect(preview.monthly?.breakdown).toMatch(/840/);
		expect(preview.session?.finalCents).toBe(30_000);
	});

	it("needs multiplier while invalid", () => {
		const profile = {...baseProfile, group_price_multiplier: null};
		const preview = billingMultiplierPricePreview(profile, pricing);
		expect(preview.needsMultiplier).toBe(true);
	});
});

describe("suggestedPaymentRecordCents with rounding", () => {
	it("applies rounded monthly unit", () => {
		const cents = suggestedPaymentRecordCents(athleteRow, baseProfile, pricing, "monthly_1", "1", "1");
		expect(cents).toBe(380_000);
	});

	it("multiplies rounded monthly unit by months_count", () => {
		const cents = suggestedPaymentRecordCents(athleteRow, baseProfile, pricing, "monthly_n", "2", "1");
		expect(cents).toBe(760_000);
	});

	it("skips rounding when round_tariff_to_hundreds false", () => {
		const profile = {...baseProfile, round_tariff_to_hundreds: false};
		const cents = suggestedPaymentRecordCents(athleteRow, profile, pricing, "monthly_1", "1", "1");
		expect(cents).toBe(384_000);
	});

	it("skips rounding when not multiplier override", () => {
		const profile = {...baseProfile, tariff_override: "inherit_group", round_tariff_to_hundreds: true};
		const cents = suggestedPaymentRecordCents(athleteRow, profile, pricing, "monthly_1", "1", "1");
		expect(cents).toBe(384_000);
	});
});