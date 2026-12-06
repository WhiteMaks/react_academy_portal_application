export default interface PaymentOverviewAthleteV1 {
	athlete_id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	pricing_group_id?: number | null;
	pricing_group_name?: string | null;
	billing_mode: string;
	balance_cents: number;
	monthly_valid_until?: string | null;
	package_sessions_remaining?: number | null;
	training_access_when_in_debt: string;
	days_until_monthly_end?: number | null;
}