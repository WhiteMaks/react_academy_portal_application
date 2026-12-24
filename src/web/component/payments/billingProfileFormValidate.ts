import PatchAthleteBillingProfileV1Request from "../../../api/models/payments/PatchAthleteBillingProfileV1Request";
import {
	BillingProfileFormFieldErrors,
	BillingProfileFormValues,
	rublesStringToCents
} from "./billingProfileFormTypes";

const REQUIRED = "Обязательное поле";

export function validateBillingProfileForm(
	form: BillingProfileFormValues
): {ok: true; body: PatchAthleteBillingProfileV1Request} | {ok: false; errors: BillingProfileFormFieldErrors} {
	const errors: BillingProfileFormFieldErrors = {};
	if (!form.billing_mode) errors.billing_mode = REQUIRED;
	if (!form.pricing_group_id) errors.pricing_group_id = REQUIRED;
	if (!form.tariff_override) errors.tariff_override = REQUIRED;
	if (!form.training_access_when_in_debt) errors.training_access_when_in_debt = REQUIRED;

	const pricingGroupId = Number(form.pricing_group_id);
	if (form.pricing_group_id && (!Number.isFinite(pricingGroupId) || pricingGroupId <= 0)) {
		errors.pricing_group_id = "Выберите группу тарификации";
	}

	if (form.tariff_override === "multiplier" && form.group_price_multiplier.trim()) {
		const mult = Number(form.group_price_multiplier.replace(",", "."));
		if (!Number.isFinite(mult) || mult <= 0) {
			errors.group_price_multiplier = "Укажите положительный множитель";
		}
	}

	if (Object.keys(errors).length > 0) {
		return {ok: false, errors};
	}

	const isExempt = form.tariff_override === "exempt";
	const monthlyCents =
		form.tariff_override === "custom" ? rublesStringToCents(form.monthly_amount_rubles) : null;
	const sessionCents =
		form.tariff_override === "custom" ? rublesStringToCents(form.session_amount_rubles) : null;
	let multiplier: number | null = null;
	if (form.tariff_override === "multiplier" && form.group_price_multiplier.trim()) {
		multiplier = Number(form.group_price_multiplier.replace(",", "."));
	}

	const body: PatchAthleteBillingProfileV1Request = {
		billing_mode: form.billing_mode as PatchAthleteBillingProfileV1Request["billing_mode"],
		pricing_group_id: pricingGroupId,
		tariff_override: form.tariff_override as PatchAthleteBillingProfileV1Request["tariff_override"],
		monthly_amount_cents: monthlyCents ?? undefined,
		session_amount_cents: sessionCents ?? undefined,
		is_exempt: isExempt,
		group_price_multiplier: multiplier ?? undefined,
		round_tariff_to_hundreds: form.round_tariff_to_hundreds === "true",
		training_access_when_in_debt:
			form.training_access_when_in_debt as PatchAthleteBillingProfileV1Request["training_access_when_in_debt"]
	};

	return {ok: true, body};
}