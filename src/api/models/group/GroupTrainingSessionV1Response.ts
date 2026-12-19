import GroupTrainingSessionCoachEmbedV1 from "./GroupTrainingSessionCoachEmbedV1";
import GroupTrainingSessionHallEmbedV1 from "./GroupTrainingSessionHallEmbedV1";

export type GroupTrainingSessionStatusV1 = "scheduled" | "cancelled";

export default interface GroupTrainingSessionV1Response {
	rule_id: number;
	occurrence_date: string;
	start_time: string;
	end_time: string;
	status: GroupTrainingSessionStatusV1;
	session_id?: number;
	hall: GroupTrainingSessionHallEmbedV1;
	coaches: GroupTrainingSessionCoachEmbedV1[];
}