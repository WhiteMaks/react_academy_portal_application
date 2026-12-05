import GroupScheduleRuleV1Response from "../../../api/models/group/GroupScheduleRuleV1Response";
import {scheduleTimeToApi} from "../../util/groupScheduleDisplay";
import {formatDateRu, ruDateMaskToIso} from "../../util/athleteDisplay";
import {normalizeTime24} from "../../util/timeInput";
import PostGroupScheduleRuleV1Request from "../../../api/models/group/PostGroupScheduleRuleV1Request";

export type ScheduleRecurrence = "once" | "daily" | "weekly";

export type ScheduleRuleFormValues = {
	recurrence: ScheduleRecurrence;
	once_date: string;
	days_of_week: number[];
	start_time: string;
	end_time: string;
	until_date: string;
	note: string;
};

export type ScheduleRuleField = keyof ScheduleRuleFormValues | "days_of_week";

export type ScheduleRuleFieldErrors = Partial<Record<ScheduleRuleField, string>>;

export const DEFAULT_WEEKLY_DAYS = [1, 3, 5];

export const EMPTY_SCHEDULE_RULE_FORM: ScheduleRuleFormValues = {
	recurrence: "weekly",
	once_date: "",
	days_of_week: [...DEFAULT_WEEKLY_DAYS],
	start_time: "17:00",
	end_time: "18:30",
	until_date: "",
	note: ""
};

export const ruleResponseToFormValues = (rule: GroupScheduleRuleV1Response): ScheduleRuleFormValues => ({
	recurrence: rule.recurrence as ScheduleRecurrence,
	once_date: rule.once_date ? formatDateRu(rule.once_date) : "",
	days_of_week: [...(rule.days_of_week ?? [])],
	start_time: rule.start_time.slice(0, 5),
	end_time: rule.end_time.slice(0, 5),
	until_date: rule.until_date ? formatDateRu(rule.until_date) : "",
	note: rule.note ?? ""
});

export const scheduleRuleFormToBody = (
	form: ScheduleRuleFormValues
): PostGroupScheduleRuleV1Request | null => {
	const start = normalizeTime24(form.start_time);
	const end = normalizeTime24(form.end_time);
	if (!start || !end) return null;

	const note = form.note.trim();
	const body: PostGroupScheduleRuleV1Request = {
		recurrence: form.recurrence,
		start_time: scheduleTimeToApi(start),
		end_time: scheduleTimeToApi(end),
		note: note || undefined
	};
	if (form.until_date.trim()) {
		const untilIso = ruDateMaskToIso(form.until_date);
		if (!untilIso) return null;
		body.until_date = untilIso;
	}
	if (form.recurrence === "once") {
		const onceIso = ruDateMaskToIso(form.once_date);
		if (!onceIso) return null;
		body.once_date = onceIso;
	}
	if (form.recurrence === "weekly") {
		body.days_of_week = [...form.days_of_week].sort((a, b) => a - b);
	}
	return body;
};