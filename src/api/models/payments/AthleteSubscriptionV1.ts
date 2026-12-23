export default interface AthleteSubscriptionV1 {
	id: number;
	subscription_type: string;
	status: string;
	valid_from?: string | null;
	valid_until?: string | null;
	sessions_total?: number | null;
	sessions_remaining?: number | null;
	payment_record_id?: number | null;
	is_family_pool?: boolean;
	created_at: string;
	updated_at: string;
}