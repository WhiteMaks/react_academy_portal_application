import AthleteBillingProfileV1Response from "../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../api/models/payments/GroupPricingV1Response";
import PaymentOverviewAthleteV1 from "../../api/models/payments/PaymentOverviewAthleteV1";
import {formatCentsRubles} from "./paymentsDisplay";

export type PaymentRecordKindUi =
	| "monthly_1"
	| "monthly_n"
	| "sessions_purchase"
	| "adjustment";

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
	_profile: PaymentOverviewAthleteV1,
	billingProfile: AthleteBillingProfileV1Response | null,
	pricing: GroupPricingV1Response | null,
	kindUi: PaymentRecordKindUi,
	monthsCount: string,
	sessionsCount: string
): number {
	if (kindUi === "adjustment") {
		return 0;
	}

	if (!billingProfile || !pricing) {
		return 0;
	}

	switch (kindUi) {
		case "monthly_1":
			return monthlyUnitCents(billingProfile, pricing);
		case "monthly_n": {
			const months = parsePositiveInt(monthsCount, 2);
			return monthlyUnitCents(billingProfile, pricing) * months;
		}
		case "sessions_purchase": {
			const sessions = parsePositiveInt(sessionsCount, 1);
			return sessionUnitCents(billingProfile, pricing) * sessions;
		}
		default:
			return 0;
	}
}

export function formatGroupPricingHint(
	groupName: string,
	pricing: GroupPricingV1Response
): string {
	return `Тариф группы «${groupName}»: месяц ${formatCentsRubles(pricing.monthly_default_cents)} → ${pricing.sessions_per_month} занятий · разовое ${formatCentsRubles(pricing.session_default_cents)} за занятие`;
}

export function monthlySessionsPreview(
	pricing: GroupPricingV1Response | null,
	monthsCount: string
): {total: number; formula: string} {
	const spm = pricing?.sessions_per_month ?? 12;
	const months = Math.max(1, parsePositiveInt(monthsCount, 1));
	return {total: months * spm, formula: `${months} × ${spm}`};
}