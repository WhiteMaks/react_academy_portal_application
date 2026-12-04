import CoachSpecializationEmbedV1 from "./CoachSpecializationEmbedV1";

export default interface CoachV1Response {
	id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	birth_date: string;
	phone: string;
	kyokushin_qualification_code?: string | null;
	specialization_ids: number[];
	specializations: CoachSpecializationEmbedV1[];
	note?: string | null;
	activity_status: string;
	groups_count?: number;
	archived_at?: string | null;
	created_at: string;
	updated_at: string;
}