import AthleteBillingProfileV1Response from "../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../api/models/payments/GroupPricingV1Response";
import PaymentOverviewAthleteV1 from "../../api/models/payments/PaymentOverviewAthleteV1";
import {formatCentsRubles} from "./paymentsDisplay";

export type PaymentRecordKindUi =
	| "monthly_1"
	| "monthly_n"
	| "sessions_purchase"
	| "adjustment";

export const ROUND_TO_HUNDREDS_STEP_CENTS = 10000;
export const ROUND_TO_HUNDREDS_HALF_STEP_CENTS = 5000;

/** Зеркало {@code root.round_scaled_tariff_unit_cents_v1}. */
export function roundScaledTariffUnitCents(unitCents: number, roundToHundreds: boolean): number {
	if (!roundToHundreds) {
		return unitCents;
	}
	if (unitCents <= 0) {
		return 0;
	}
	let unit = unitCents;
	const rem = unit % ROUND_TO_HUNDREDS_STEP_CENTS;
	if (rem <= ROUND_TO_HUNDREDS_HALF_STEP_CENTS) {
		unit -= rem;
	} else {
		unit += ROUND_TO_HUNDREDS_STEP_CENTS - rem;
	}
	if (unit < ROUND_TO_HUNDREDS_STEP_CENTS) {
		return ROUND_TO_HUNDREDS_STEP_CENTS;
	}
	return unit;
}

function isExempt(profile: AthleteBillingProfileV1Response): boolean {
	return profile.is_exempt || profile.tariff_override === "exempt";
}

function groupPriceMultiplier(profile: AthleteBillingProfileV1Response): number {
	return profile.group_price_multiplier ?? 1;
}

export function appliesRoundTariffToHundreds(profile: AthleteBillingProfileV1Response): boolean {
	return (
		profile.tariff_override === "multiplier" &&
		profile.group_price_multiplier != null &&
		profile.round_tariff_to_hundreds === true
	);
}

function scaledGroupCents(profile: AthleteBillingProfileV1Response, baseCents: number): number {
	return Math.round(baseCents * groupPriceMultiplier(profile));
}

function roundUnitIfNeeded(
	profile: AthleteBillingProfileV1Response,
	scaledUnitCents: number
): number {
	return roundScaledTariffUnitCents(scaledUnitCents, appliesRoundTariffToHundreds(profile));
}

function monthlyUnitCents(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response
): number {
	if (isExempt(profile)) return 0;
	if (profile.tariff_override === "custom" && profile.monthly_amount_cents != null) {
		return profile.monthly_amount_cents;
	}
	const scaled = scaledGroupCents(profile, pricing.monthly_default_cents);
	return roundUnitIfNeeded(profile, scaled);
}

function sessionUnitCents(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response
): number {
	if (isExempt(profile)) return 0;
	if (profile.tariff_override === "custom" && profile.session_amount_cents != null) {
		return profile.session_amount_cents;
	}
	const scaled = scaledGroupCents(profile, pricing.session_default_cents);
	return roundUnitIfNeeded(profile, scaled);
}

export function scaledMonthlyUnitBeforeRounding(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response
): number {
	if (isExempt(profile)) return 0;
	if (profile.tariff_override === "custom" && profile.monthly_amount_cents != null) {
		return profile.monthly_amount_cents;
	}
	return scaledGroupCents(profile, pricing.monthly_default_cents);
}

export function scaledSessionUnitBeforeRounding(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response
): number {
	if (isExempt(profile)) return 0;
	if (profile.tariff_override === "custom" && profile.session_amount_cents != null) {
		return profile.session_amount_cents;
	}
	return scaledGroupCents(profile, pricing.session_default_cents);
}

export function formatTariffRoundingBreakdown(
	scaledCents: number,
	roundedCents: number,
	multiplier: number
): string {
	const rem = scaledCents % ROUND_TO_HUNDREDS_STEP_CENTS;
	const remRub = rem / 100;
	const afterWord = multiplier < 1 ? "скидки" : multiplier > 1 ? "надбавки" : "множителя";
	let comparison: string;
	if (rem <= ROUND_TO_HUNDREDS_HALF_STEP_CENTS) {
		comparison = remRub === 50 ? "≤ 50 ₽" : "< 50 ₽";
	} else {
		comparison = "> 50 ₽";
	}
	return `После ${afterWord} ${formatCentsRubles(scaledCents)}; остаток ${remRub} ₽ ${comparison} → ${formatCentsRubles(roundedCents)}`;
}

export type TariffRoundingPreview = {
	visible: boolean;
	titlePrefix: string;
	unitCents: number;
	breakdown: string;
};

export type TariffUnitPricePreviewLine = {
	finalCents: number;
	breakdown: string | null;
};

export type BillingMultiplierPricePreview = {
	visible: boolean;
	needsMultiplier: boolean;
	needsPricing: boolean;
	monthly: TariffUnitPricePreviewLine | null;
	session: TariffUnitPricePreviewLine | null;
};

function unitPricePreviewLine(
	profile: AthleteBillingProfileV1Response,
	scaledCents: number,
	finalCents: number
): TariffUnitPricePreviewLine | null {
	if (scaledCents <= 0 && finalCents <= 0) {
		return null;
	}
	const mult = groupPriceMultiplier(profile);
	const roundOn = appliesRoundTariffToHundreds(profile);
	let breakdown: string | null = null;
	if (roundOn && scaledCents !== finalCents) {
		breakdown = formatTariffRoundingBreakdown(scaledCents, finalCents, mult);
	} else if (roundOn && scaledCents === finalCents && scaledCents > 0) {
		const afterWord = mult < 1 ? "скидки" : mult > 1 ? "надбавки" : "множителя";
		breakdown = `После ${afterWord} ${formatCentsRubles(scaledCents)}; кратно 100 ₽ без дополнительного округления`;
	}
	return {finalCents, breakdown};
}

/** Превью месяца и разового занятия при тарифе «Скидка / надбавка» (live из формы). */
export function billingMultiplierPricePreview(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response | null
): BillingMultiplierPricePreview {
	const idle: BillingMultiplierPricePreview = {
		visible: false,
		needsMultiplier: false,
		needsPricing: false,
		monthly: null,
		session: null
	};
	if (profile.tariff_override !== "multiplier") {
		return idle;
	}
	const mult = profile.group_price_multiplier;
	if (mult == null || !Number.isFinite(mult) || mult <= 0) {
		return {...idle, visible: true, needsMultiplier: true};
	}
	if (!pricing) {
		return {...idle, visible: true, needsPricing: true};
	}
	const monthlyScaled = scaledMonthlyUnitBeforeRounding(profile, pricing);
	const sessionScaled = scaledSessionUnitBeforeRounding(profile, pricing);
	const monthlyFinal = monthlyUnitCents(profile, pricing);
	const sessionFinal = sessionUnitCents(profile, pricing);
	const monthly = unitPricePreviewLine(profile, monthlyScaled, monthlyFinal);
	const session = unitPricePreviewLine(profile, sessionScaled, sessionFinal);
	if (!monthly && !session) {
		return idle;
	}
	return {
		visible: true,
		needsMultiplier: false,
		needsPricing: false,
		monthly,
		session
	};
}

export function monthlyTariffRoundingPreview(
	profile: AthleteBillingProfileV1Response,
	pricing: GroupPricingV1Response | null
): TariffRoundingPreview {
	const empty: TariffRoundingPreview = {
		visible: false,
		titlePrefix: "Месяц к оплате",
		unitCents: 0,
		breakdown: ""
	};
	const block = billingMultiplierPricePreview(profile, pricing);
	if (!block.monthly || !appliesRoundTariffToHundreds(profile)) return empty;
	return {
		visible: true,
		titlePrefix: "Месяц к оплате",
		unitCents: block.monthly.finalCents,
		breakdown: block.monthly.breakdown ?? ""
	};
}

export function paymentRecordRoundingPreview(
	billingProfile: AthleteBillingProfileV1Response | null,
	pricing: GroupPricingV1Response | null,
	kindUi: PaymentRecordKindUi
): TariffRoundingPreview {
	const empty: TariffRoundingPreview = {
		visible: false,
		titlePrefix: "Месяц к оплате",
		unitCents: 0,
		breakdown: ""
	};
	if (!billingProfile || !pricing || kindUi === "adjustment") return empty;
	if (kindUi === "sessions_purchase") {
		if (!appliesRoundTariffToHundreds(billingProfile)) return empty;
		const scaled = scaledSessionUnitBeforeRounding(billingProfile, pricing);
		const rounded = sessionUnitCents(billingProfile, pricing);
		if (scaled <= 0 && rounded <= 0) return empty;
		return {
			visible: true,
			titlePrefix: "Разовое к оплате",
			unitCents: rounded,
			breakdown: formatTariffRoundingBreakdown(scaled, rounded, groupPriceMultiplier(billingProfile))
		};
	}
	return monthlyTariffRoundingPreview(billingProfile, pricing);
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