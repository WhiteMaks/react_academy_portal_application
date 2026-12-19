import {AttendanceSessionPhase} from "./AttendanceSessionPhase";

export default interface AttendanceSessionSummaryV1Response {
	session_id: number;
	group_id: number;
	title: string;
	hall_name: string;
	rule_id: number;
	occurrence_date: string;
	start_time: string;
	end_time: string;
	present: number;
	absent: number;
	sick: number;
	unmarked: number;
	session_phase: AttendanceSessionPhase;
	cancelled: boolean;
}