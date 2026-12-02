export default interface PatchAthleteBillingProfileV1Request {
	billing_mode: "monthly" | "single_session";
	pricing_group_id?: number | null;
	tariff_override: "inherit_group" | "exempt" | "custom" | "multiplier";
	monthly_amount_cents?: number | null;
	session_amount_cents?: number | null;
	is_exempt: boolean;
	group_price_multiplier?: number | null;
	training_access_when_in_debt: "allow" | "deny";
}