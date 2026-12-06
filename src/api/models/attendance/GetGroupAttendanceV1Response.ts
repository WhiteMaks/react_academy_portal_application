import AthletePaymentAlertV1 from "./AthletePaymentAlertV1";
import AttendanceMarkV1Response from "./AttendanceMarkV1Response";
import AttendanceWarningV1 from "./AttendanceWarningV1";

export default interface GetGroupAttendanceV1Response {
	group_id: number;
	session_id: number;
	rule_id: number;
	occurrence_date: string;
	start_time: string;
	end_time: string;
	marks: AttendanceMarkV1Response[];
	payment_alerts?: AthletePaymentAlertV1[];
	warnings?: AttendanceWarningV1[];
}