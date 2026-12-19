export default interface PaymentOverviewAthleteV1 {
	athlete_id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	pricing_group_id?: number | null;
	pricing_group_name?: string | null;
	billing_mode: string;
	sessions_remaining: number;
	training_access_when_in_debt: string;
	active_batches_count: number;
	activity_status: string;
	head_subscription_type?: string | null;
	head_sessions_remaining?: number | null;
	head_sessions_total?: number | null;
}