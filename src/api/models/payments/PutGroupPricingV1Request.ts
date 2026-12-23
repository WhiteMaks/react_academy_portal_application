export default interface PutGroupPricingV1Request {
	monthly_default_cents: number;
	session_default_cents: number;
	sessions_per_month: number;
	family_discount_cents: number;
	effective_from?: string | null;
}