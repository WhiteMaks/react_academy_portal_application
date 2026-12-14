import GroupTrainingSessionV1Response from "./GroupTrainingSessionV1Response";

export default interface GetGroupTrainingSessionsV1Response {
	sessions: GroupTrainingSessionV1Response[];
	from: string;
	to: string;
	total: number;
}