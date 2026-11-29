export default interface PutGroupV1Request {
	name: string;
	coach_id: number;
	direction?: string;
	age_label?: string;
	note?: string;
	activity_status: string;
}