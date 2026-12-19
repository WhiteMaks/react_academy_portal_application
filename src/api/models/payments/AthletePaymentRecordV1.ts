export default interface AthletePaymentRecordV1 {
	id: number;
	kind: string;
	amount_cents: number;
	paid_at: string;
	method: string;
	months_count?: number | null;
	sessions_count?: number | null;
	note?: string | null;
	created_at: string;
}