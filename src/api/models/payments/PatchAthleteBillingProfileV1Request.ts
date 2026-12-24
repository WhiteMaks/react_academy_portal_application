import type {TariffOverrideV1} from "../TariffOverrideV1";

export default interface PatchAthleteBillingProfileV1Request {
	billing_mode: "monthly" | "single_session";
	pricing_group_id?: number | null;
	tariff_override: TariffOverrideV1;
	monthly_amount_cents?: number | null;
	session_amount_cents?: number | null;
	is_exempt: boolean;
	group_price_multiplier?: number | null;
	round_tariff_to_hundreds: boolean;
	training_access_when_in_debt: "allow" | "deny";
}