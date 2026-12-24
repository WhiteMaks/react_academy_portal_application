export default interface AthleteBillingActivityV1 {
	occurred_at: string;
	type: "payment" | "session_debit";
	payment_id?: number;
	kind?: string;
	amount_cents?: number;
	paid_at?: string;
	method?: string;
	months_count?: number | null;
	sessions_count?: number | null;
	note?: string | null;
	charge_id?: number;
	group_id?: number;
	group_name?: string;
	session_date?: string;
	sessions_delta?: number;
	charge_athlete_id?: number;
	charge_athlete_full_name?: string;
}