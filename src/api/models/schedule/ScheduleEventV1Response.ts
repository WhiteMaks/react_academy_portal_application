import ScheduleEventCoachEmbedV1 from "./ScheduleEventCoachEmbedV1";
import ScheduleEventHallEmbedV1 from "./ScheduleEventHallEmbedV1";

export default interface ScheduleEventV1Response {
	occurrence_date: string;
	start_time: string;
	end_time: string;
	group_id: number;
	group_name: string;
	rule_id: number;
	recurrence: string;
	coaches: ScheduleEventCoachEmbedV1[];
	hall: ScheduleEventHallEmbedV1;
	note?: string | null;
	cancelled?: boolean;
}