import GroupScheduleRuleV1Response from "../../api/models/group/GroupScheduleRuleV1Response";
import {formatDateRu} from "./athleteDisplay";

const DOW_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

export const formatScheduleTimeToken = (raw: string): string => {
	const trimmed = raw.trim();
	const match = /^(\d{2}):(\d{2})/.exec(trimmed);
	return match ? `${match[1]}:${match[2]}` : trimmed;
};

export const formatScheduleTimeRange = (start: string, end: string): string =>
	`${formatScheduleTimeToken(start)}–${formatScheduleTimeToken(end)}`;

export const scheduleRecurrenceLabel = (recurrence: string): string => {
	switch (recurrence) {
		case "once":
			return "Разово";
		case "daily":
			return "Каждый день";
		case "weekly":
			return "Каждую неделю";
		default:
			return recurrence;
	}
};

export const formatScheduleRuleWhen = (rule: GroupScheduleRuleV1Response): string => {
	if (rule.recurrence === "once") {
		return rule.once_date ? formatDateRu(rule.once_date) : "—";
	}
	if (rule.recurrence === "daily") {
		return "Ежедневно";
	}
	const days = [...(rule.days_of_week ?? [])].filter(d => d >= 1 && d <= 7).sort((a, b) => a - b);
	if (days.length === 0) return "—";
	return days.map(d => DOW_LABELS[d - 1]).join(", ");
};

export const formatScheduleRuleUntil = (rule: GroupScheduleRuleV1Response): string =>
	rule.until_date ? formatDateRu(rule.until_date) : "—";

export const formatScheduleRuleNote = (note?: string | null): string => {
	const trimmed = note?.trim();
	return trimmed ? trimmed : "—";
};

const compareTimeTokens = (start: string, end: string): number => {
	const s = formatScheduleTimeToken(start);
	const e = formatScheduleTimeToken(end);
	return s.localeCompare(e);
};

export const isScheduleEndAfterStart = (start: string, end: string): boolean =>
	compareTimeTokens(start, end) < 0;

/** API time: HH:MM → HH:MM:00 when backend expects seconds. */
export const scheduleTimeToApi = (value: string): string => {
	const token = formatScheduleTimeToken(value);
	return token.length === 5 ? `${token}:00` : token;
};