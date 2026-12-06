import AthleteBillingProfileV1Response from "../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../api/models/payments/GroupPricingV1Response";
import PaymentOverviewAthleteV1 from "../../api/models/payments/PaymentOverviewAthleteV1";
import {formatCentsRubles} from "./paymentsDisplay";

export type PaymentRecordKindUi =
	| "monthly_1"
	| "monthly_n"
	| "session_1"
	| "session_n"
	| "balance_top_up";

function defaultTopUpCents(row: PaymentOverviewAthleteV1): number {
	if (row.balance_cents < 0) return -row.balance_cents;
	return 0;
}

function isExempt(profile: AthleteBillingProfileV1Response): boolean {
	return profile.is_exempt || profile.tariff_override === "exempt";
}

function groupPriceMultiplier(profile: AthleteBillingProfileV1Response): number {
	return profile.group_price_multiplier ?? 1;
}

function scaledGroupCents(profile: AthleteBillingProfileV1Response, baseCents: number): number {
	return Math.round(baseCents * groupPriceMultiplier(profile));
}

function monthlyUnitCents(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response
): number {
	if (isExempt(profile)) return 0;
	if (profile.tariff_override === "custom" && profile.monthly_amount_cents != null) {
		return profile.monthly_amount_cents;
	}
	return scaledGroupCents(profile, pricing.monthly_default_cents);
}

function sessionUnitCents(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response
): number {
	if (isExempt(profile)) return 0;
	if (profile.tariff_override === "custom" && profile.session_amount_cents != null) {
		return profile.session_amount_cents;
	}
	return scaledGroupCents(profile, pricing.session_default_cents);
}

function parsePositiveInt(raw: string, fallback: number): number {
	const n = Number(raw);
	return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function suggestedPaymentRecordCents(
	row: PaymentOverviewAthleteV1,
	profile: AthleteBillingProfileV1Response | null,
	pricing: GroupPricingV1Response | null,
	kindUi: PaymentRecordKindUi,
	monthsCount: string,
	sessionsCount: string
): number {
	if (kindUi === "balance_top_up") {
		return defaultTopUpCents(row);
	}

	if (!profile || !pricing) {
		return 0;
	}

	switch (kindUi) {
		case "monthly_1":
			return monthlyUnitCents(profile, pricing);
		case "monthly_n": {
			const months = parsePositiveInt(monthsCount, 2);
			return monthlyUnitCents(profile, pricing) * months;
		}
		case "session_1":
			return sessionUnitCents(profile, pricing);
		case "session_n": {
			const sessions = parsePositiveInt(sessionsCount, 2);
			return sessionUnitCents(profile, pricing) * sessions;
		}
		default:
			return 0;
	}
}

export function formatGroupPricingHint(
	groupName: string,
	pricing: GroupPricingV1Response
): string {
	return `Цены группы «${groupName}»: месяц ${formatCentsRubles(pricing.monthly_default_cents)} · разовое ${formatCentsRubles(pricing.session_default_cents)}`;
}