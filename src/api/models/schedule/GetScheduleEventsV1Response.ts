import ScheduleEventV1Response from "./ScheduleEventV1Response";

export default interface GetScheduleEventsV1Response {
	events: ScheduleEventV1Response[];
	from: string;
	to: string;
	total: number;
}