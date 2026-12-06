import GroupV1Response from "./GroupV1Response";

export default interface GetGroupsV1Response {
	groups: GroupV1Response[];
	total: number;
	limit: number;
	offset: number;
}