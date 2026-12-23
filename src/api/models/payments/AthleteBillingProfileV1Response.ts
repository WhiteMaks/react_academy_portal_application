export type AthletePricingGroupOptionV1 = {
	id: number;
	name: string;
};

export default interface AthleteBillingProfileV1Response {
	athlete_id: number;
	billing_mode: string;
	pricing_group_id?: number | null;
	tariff_override: string;
	monthly_amount_cents?: number | null;
	session_amount_cents?: number | null;
	is_exempt: boolean;
	group_price_multiplier?: number | null;
	round_tariff_to_hundreds: boolean;
	training_access_when_in_debt: string;
	pricing_group_options?: AthletePricingGroupOptionV1[];
	updated_at: string;
}