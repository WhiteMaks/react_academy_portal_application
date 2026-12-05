import {AttendanceSessionPhase} from "../../api/models/attendance/AttendanceSessionPhase";

export const homeSessionPhaseLabel = (phase: AttendanceSessionPhase): string => {
	switch (phase) {
		case "in_progress":
			return "Идёт";
		case "upcoming":
			return "Скоро";
		case "completed":
			return "Завершено";
		default:
			return phase;
	}
};

export const homeSessionPhaseClassName = (phase: AttendanceSessionPhase): string =>
	`session-phase-pill session-phase-pill--${phase}`;