import GetPaymentsOverviewV1Response from "../models/payments/GetPaymentsOverviewV1Response";
import PaymentOverviewAthleteV1 from "../models/payments/PaymentOverviewAthleteV1";

export function findAthleteInPaymentsOverview(
	response: GetPaymentsOverviewV1Response,
	athleteId: number
): PaymentOverviewAthleteV1 | undefined {
	for (const row of [
		...response.negative_balance,
		...response.subscription_expiring,
		...response.no_coverage
	]) {
		if (row.athlete_id === athleteId) return row;
	}
	return undefined;
}