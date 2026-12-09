export default interface PaymentRecordV1Response {
	id: number;
	athlete_id: number;
	kind: string;
	amount_cents: number;
	paid_at: string;
	method: string;
	months_count?: number | null;
	sessions_count?: number | null;
	note?: string | null;
	created_at: string;
	sessions_remaining_after: number;
	subscription_id?: number | null;
}