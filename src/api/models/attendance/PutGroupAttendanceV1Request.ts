export type AttendanceMarkInputV1 = {
	athlete_id: number;
	status: "present" | "absent" | "sick";
};

export default interface PutGroupAttendanceV1Request {
	session_id: number;
	marks: AttendanceMarkInputV1[];
}