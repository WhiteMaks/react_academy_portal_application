export default interface GroupPricingV1Response {
	group_id: number;
	monthly_default_cents: number;
	session_default_cents: number;
	effective_from: string;
	updated_at: string;
}