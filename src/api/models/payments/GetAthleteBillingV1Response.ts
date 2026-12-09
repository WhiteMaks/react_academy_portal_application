import AthleteSubscriptionV1 from "./AthleteSubscriptionV1";
import AthletePaymentRecordV1 from "./AthletePaymentRecordV1";
import AthleteBillingActivityV1 from "./AthleteBillingActivityV1";

export default interface GetAthleteBillingV1Response {
	athlete_id: number;
	sessions_remaining: number;
	subscriptions: AthleteSubscriptionV1[];
	payment_records: AthletePaymentRecordV1[];
	activity: AthleteBillingActivityV1[];
}