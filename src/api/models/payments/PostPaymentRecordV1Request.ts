export default interface PostPaymentRecordV1Request {
	athlete_id: number;
	kind: "monthly" | "sessions_purchase" | "adjustment";
	months_count?: number;
	sessions_count?: number;
	amount_cents: number;
	paid_at: string;
	method: "cash" | "card" | "transfer";
	note?: string;
}