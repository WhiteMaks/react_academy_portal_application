export default interface PostPaymentRecordV1Request {
	athlete_id: number;
	kind: "monthly" | "balance_top_up";
	months_count?: number;
	sessions_count?: number;
	amount_cents: number;
	paid_at: string;
	method: "cash" | "card" | "transfer";
	note?: string | null;
}