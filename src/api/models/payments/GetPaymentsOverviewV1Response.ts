import PaymentOverviewAthleteV1 from "./PaymentOverviewAthleteV1";

export default interface GetPaymentsOverviewV1Response {
	negative_balance: PaymentOverviewAthleteV1[];
	subscription_expiring: PaymentOverviewAthleteV1[];
	no_coverage: PaymentOverviewAthleteV1[];
}