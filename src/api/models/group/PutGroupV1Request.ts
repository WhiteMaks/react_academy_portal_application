export default interface PutGroupV1Request {
	name: string;
	coach_ids: number[];
	specialization_id: number;
	age_label?: string;
	note?: string;
	activity_status: string;
}