import {AttendanceSessionPhase} from "../../api/models/attendance/AttendanceSessionPhase";
import {formatScheduleTimeRange, formatScheduleTimeToken} from "./groupScheduleDisplay";
import {parseIsoDate} from "./athleteDisplay";

const MONTHS_GENITIVE = [
	"января",
	"февраля",
	"марта",
	"апреля",
	"мая",
	"июня",
	"июля",
	"августа",
	"сентября",
	"октября",
	"ноября",
	"декабря"
] as const;

export const attendancePhaseLabel = (phase: AttendanceSessionPhase): string => {
	switch (phase) {
		case "completed":
			return "Завершено";
		case "in_progress":
			return "Сейчас";
		case "upcoming":
			return "Скоро";
		default:
			return phase;
	}
};

export const attendancePhaseAriaHint = (phase: AttendanceSessionPhase): string => {
	switch (phase) {
		case "completed":
			return "завершено";
		case "in_progress":
			return "сейчас идёт";
		case "upcoming":
			return "скоро";
		default:
			return phase;
	}
};

export const attendancePhaseClassName = (phase: AttendanceSessionPhase): string => {
	switch (phase) {
		case "completed":
			return "attendance-phase attendance-phase--completed";
		case "in_progress":
			return "attendance-phase attendance-phase--in-progress";
		case "upcoming":
			return "attendance-phase attendance-phase--upcoming";
		default:
			return "attendance-phase";
	}
};

export const formatAttendanceSlotTimeRange = (startTime: string, endTime: string): string =>
	formatScheduleTimeRange(startTime, endTime);

export const formatAttendanceDetailSessionLine = (
	occurrenceDate: string,
	startTime: string,
	endTime: string
): string => {
	const date = parseIsoDate(occurrenceDate);
	const datePart = date
		? `${date.getUTCDate()} ${MONTHS_GENITIVE[date.getUTCMonth()]}`
		: occurrenceDate;
	return `${datePart}, ${formatScheduleTimeRange(startTime, endTime)}`;
};

export const attendanceSessionDateTimeAttr = (
	occurrenceDate: string,
	startTime: string,
	endTime: string
): string => {
	const start = formatScheduleTimeToken(startTime);
	const end = formatScheduleTimeToken(endTime);
	return `${occurrenceDate}T${start}/${end}`;
};