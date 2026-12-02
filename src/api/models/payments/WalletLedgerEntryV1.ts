export default interface WalletLedgerEntryV1 {
	id: number;
	entry_kind: string;
	amount_cents: number;
	balance_after_cents: number;
	payment_record_id?: number | null;
	payment_method?: string | null;
	payment_record_kind?: string | null;
	note?: string | null;
	created_at: string;
}