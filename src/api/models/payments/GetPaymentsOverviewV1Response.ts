import PaymentOverviewAthleteV1 from "./PaymentOverviewAthleteV1";

export default interface GetPaymentsOverviewV1Response {
	sessions_low: PaymentOverviewAthleteV1[];
	no_sessions: PaymentOverviewAthleteV1[];
}