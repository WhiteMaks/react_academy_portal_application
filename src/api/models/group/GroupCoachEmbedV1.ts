export default interface GroupCoachEmbedV1 {
	id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	activity_status: string;
}