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
	"training_access_when_in_debt"
];

export const EMPTY_BILLING_PROFILE_FORM: BillingProfileFormValues = {
	billing_mode: "monthly",
	pricing_group_id: "",
	tariff_override: "inherit_group",
	monthly_amount_rubles: "",
	session_amount_rubles: "",
	group_price_multiplier: "",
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
		training_access_when_in_debt: profile.training_access_when_in_debt || "deny"
	};
}

export function isBillingProfileFormDirty(
	a: BillingProfileFormValues,
	b: BillingProfileFormValues
): boolean {
	return BILLING_PROFILE_FIELD_FOCUS_ORDER.some(key => a[key] !== b[key]);
}

export {rublesStringToCents};