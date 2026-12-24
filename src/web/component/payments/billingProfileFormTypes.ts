import AthleteBillingProfileV1Response from "../../../api/models/payments/AthleteBillingProfileV1Response";
import {normalizeBillingMode} from "../../util/paymentsDisplay";
import {centsToRublesString, rublesStringToCents} from "./billingProfileFormUtils";

export type BillingProfileFormValues = {
	billing_mode: string;
	pricing_group_id: string;
	tariff_override: string;
	monthly_amount_rubles: string;
	session_amount_rubles: string;
	group_price_multiplier: string;
	round_tariff_to_hundreds: string;
	training_access_when_in_debt: string;
};

export type BillingProfileFormField = keyof BillingProfileFormValues;

export const BILLING_PROFILE_FIELD_FOCUS_ORDER: BillingProfileFormField[] = [
	"billing_mode",
	"pricing_group_id",
	"tariff_override",
	"monthly_amount_rubles",
	"session_amount_rubles",
	"group_price_multiplier",
	"round_tariff_to_hundreds",
	"training_access_when_in_debt"
];

export const EMPTY_BILLING_PROFILE_FORM: BillingProfileFormValues = {
	billing_mode: "monthly",
	pricing_group_id: "",
	tariff_override: "inherit_group",
	monthly_amount_rubles: "",
	session_amount_rubles: "",
	group_price_multiplier: "",
	round_tariff_to_hundreds: "false",
	training_access_when_in_debt: "deny"
};

export type BillingProfileFormFieldErrors = Partial<Record<BillingProfileFormField, string>>;

export function billingProfileResponseToForm(profile: AthleteBillingProfileV1Response): BillingProfileFormValues {
	return {
		billing_mode: normalizeBillingMode(profile.billing_mode || "monthly"),
		pricing_group_id: profile.pricing_group_id ? String(profile.pricing_group_id) : "",
		tariff_override: profile.tariff_override || "inherit_group",
		monthly_amount_rubles: centsToRublesString(profile.monthly_amount_cents),
		session_amount_rubles: centsToRublesString(profile.session_amount_cents),
		group_price_multiplier:
			profile.group_price_multiplier != null ? String(profile.group_price_multiplier) : "",
		round_tariff_to_hundreds: profile.round_tariff_to_hundreds ? "true" : "false",
		training_access_when_in_debt: profile.training_access_when_in_debt || "deny"
	};
}

export function billingFormToPricingProfile(form: BillingProfileFormValues): AthleteBillingProfileV1Response {
	const multiplierRaw = form.group_price_multiplier.trim();
	const multiplier = multiplierRaw ? Number(multiplierRaw.replace(",", ".")) : null;
	return {
		athlete_id: 0,
		billing_mode: form.billing_mode,
		pricing_group_id: form.pricing_group_id ? Number(form.pricing_group_id) : null,
		tariff_override: form.tariff_override,
		monthly_amount_cents:
			form.tariff_override === "custom" && form.monthly_amount_rubles.trim()
				? Math.round(Number(form.monthly_amount_rubles.replace(",", ".")) * 100)
				: null,
		session_amount_cents:
			form.tariff_override === "custom" && form.session_amount_rubles.trim()
				? Math.round(Number(form.session_amount_rubles.replace(",", ".")) * 100)
				: null,
		is_exempt: form.tariff_override === "exempt",
		group_price_multiplier: Number.isFinite(multiplier as number) ? multiplier : null,
		round_tariff_to_hundreds: form.round_tariff_to_hundreds === "true",
		training_access_when_in_debt: form.training_access_when_in_debt,
		updated_at: ""
	};
}

export function isBillingProfileFormDirty(
	a: BillingProfileFormValues,
	b: BillingProfileFormValues
): boolean {
	return BILLING_PROFILE_FIELD_FOCUS_ORDER.some(key => a[key] !== b[key]);
}

export {rublesStringToCents};