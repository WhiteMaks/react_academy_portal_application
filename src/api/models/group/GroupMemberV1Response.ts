export default interface GroupMemberV1Response {
	athlete_id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	phone: string;
	birth_date: string;
	activity_status: string;
	created_at: string;
}