import AthleteSubscriptionV1 from "./AthleteSubscriptionV1";
import WalletLedgerEntryV1 from "./WalletLedgerEntryV1";

export default interface GetAthleteWalletV1Response {
	athlete_id: number;
	balance_cents: number;
	ledger_total_count?: number;
	subscriptions: AthleteSubscriptionV1[];
	ledger: WalletLedgerEntryV1[];
}