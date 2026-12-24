export default interface AthleteFamilyContextV1Response {
	member_ids: number[];
	member_count: number;
	family_tariff_active: boolean;
	monthly_preview_cents: number;
	months_count: number;
	monthly_due_cents: number;
	monthly_default_cents: number;
	family_discount_cents: number;
	sessions_per_month: number;
	sessions_each_member: number;
}