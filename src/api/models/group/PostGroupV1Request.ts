export default interface PostGroupV1Request {
	name: string;
	coach_id: number;
	hall_id: number;
	specialization_id: number;
	age_label?: string;
	note?: string;
}