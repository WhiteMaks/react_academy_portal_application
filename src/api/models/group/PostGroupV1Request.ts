export default interface PostGroupV1Request {
	name: string;
	coach_id: number;
	hall_id: number;
	direction?: string;
	age_label?: string;
	note?: string;
}