import AttendanceMarkV1Response from "./AttendanceMarkV1Response";

export default interface GetGroupAttendanceV1Response {
	group_id: number;
	session_id: number;
	rule_id: number;
	occurrence_date: string;
	start_time: string;
	end_time: string;
	marks: AttendanceMarkV1Response[];
}