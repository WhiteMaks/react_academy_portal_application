export default interface AthletePaymentAlertV1 {
	athlete_id: number;
	code: "payment_overdue" | "payment_due_soon" | string;
	label: string;
	detail?: string;
}