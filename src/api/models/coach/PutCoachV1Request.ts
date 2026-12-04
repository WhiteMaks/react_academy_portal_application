export default interface PutCoachV1Request {
	last_name: string;
	first_name: string;
	patronymic?: string;
	birth_date: string;
	phone: string;
	kyokushin_qualification_code?: string | null;
	specialization_ids: number[];
	note?: string;
	activity_status: string;
}