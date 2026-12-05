export default interface PutGroupPricingV1Request {
	monthly_default_cents: number;
	session_default_cents: number;
	effective_from?: string | null;
}