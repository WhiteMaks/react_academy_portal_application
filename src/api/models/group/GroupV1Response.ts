import GroupCoachEmbedV1 from "./GroupCoachEmbedV1";
import GroupHallEmbedV1 from "./GroupHallEmbedV1";

export default interface GroupV1Response {
	id: number;
	name: string;
	coach_id: number;
	hall_id: number;
	specialization_id: number;
	specialization_name: string;
	specialization_archived: boolean;
	age_label?: string | null;
	note?: string | null;
	activity_status: string;
	members_count: number;
	schedule_summary?: string | null;
	coach: GroupCoachEmbedV1;
	hall: GroupHallEmbedV1;
	archived_at?: string | null;
	created_at: string;
	updated_at: string;
}