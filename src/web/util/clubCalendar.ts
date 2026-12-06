import {parseIsoDate} from "./athleteDisplay";
import {addDaysIso, startOfWeekMondayIso, WEEKDAY_SHORT} from "./scheduleCalendar";

const CLUB_TIMEZONE = "Europe/Moscow";

/** Календарный день клуба (Europe/Moscow) в ISO YYYY-MM-DD. */
export const todayIsoInClubTz = (): string => {
	const formatter = new Intl.DateTimeFormat("en-CA", {
		timeZone: CLUB_TIMEZONE,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	});
	return formatter.format(new Date());
};

export const yesterdayIsoInClubTz = (): string => addDaysIso(todayIsoInClubTz(), -1);

export const clubWeekMondayIso = (anchorIso: string): string => startOfWeekMondayIso(anchorIso);

export const clubWeekDayLabels = (): readonly string[] =>
	WEEKDAY_SHORT.map(label => label.toUpperCase());

export const weekStripDayNumber = (iso: string): string => {
	const date = parseIsoDate(iso);
	if (!date) return "—";
	return String(date.getUTCDate());
};

export const weekDaysFromMonday = (mondayIso: string): string[] =>
	Array.from({length: 7}, (_, index) => addDaysIso(mondayIso, index));