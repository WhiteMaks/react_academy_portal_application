import {SCHEDULE_RULE_NOTE_MAX_LEN} from "../../../api/constants/groupFieldLimits";
import {GROUP_FIELD_TOO_LONG_MSG} from "../../../api/constants/groupFieldLimits";
import {isScheduleEndAfterStart} from "../../util/groupScheduleDisplay";
import {isValidTime24} from "../../util/timeInput";
import {RU_DATE_INVALID_MSG, validateRuDateMask} from "../../util/athleteDisplay";
import {ScheduleRuleFieldErrors, ScheduleRuleFormValues, scheduleRuleFormToBody} from "./scheduleRuleFormTypes";
import PostGroupScheduleRuleV1Request from "../../../api/models/group/PostGroupScheduleRuleV1Request";

const END_TIME_ERROR = "Время окончания должно быть позже времени начала";
const ONCE_DATE_ERROR = "Укажите дату занятия";
const DOW_ERROR = "Выберите хотя бы один день недели";
const START_TIME_ERROR = "Укажите время начала";
const END_REQUIRED_ERROR = "Укажите время окончания";
const TIME_FORMAT_ERROR = "Формат 24 часа: ЧЧ:ММ (например 17:00)";

export const validateScheduleRuleForm = (
	form: ScheduleRuleFormValues
): {ok: true; body: PostGroupScheduleRuleV1Request} | {ok: false; errors: ScheduleRuleFieldErrors} => {
	const errors: ScheduleRuleFieldErrors = {};

	if (!form.start_time.trim()) errors.start_time = START_TIME_ERROR;
	else if (!isValidTime24(form.start_time)) errors.start_time = TIME_FORMAT_ERROR;
	if (!form.end_time.trim()) errors.end_time = END_REQUIRED_ERROR;
	else if (!isValidTime24(form.end_time)) errors.end_time = TIME_FORMAT_ERROR;
	if (
		form.start_time.trim() &&
		form.end_time.trim() &&
		!isScheduleEndAfterStart(form.start_time, form.end_time)
	) {
		errors.end_time = END_TIME_ERROR;
	}

	if (form.recurrence === "once") {
		if (!form.once_date.trim()) {
			errors.once_date = ONCE_DATE_ERROR;
		} else if (validateRuDateMask(form.once_date).error) {
			errors.once_date = RU_DATE_INVALID_MSG;
		}
	}

	if (form.until_date.trim() && validateRuDateMask(form.until_date).error) {
		errors.until_date = RU_DATE_INVALID_MSG;
	}

	if (form.recurrence === "weekly" && form.days_of_week.length === 0) {
		errors.days_of_week = DOW_ERROR;
	}

	if (form.note.length > SCHEDULE_RULE_NOTE_MAX_LEN) {
		errors.note = GROUP_FIELD_TOO_LONG_MSG(SCHEDULE_RULE_NOTE_MAX_LEN);
	}

	if (Object.keys(errors).length > 0) {
		return {ok: false, errors};
	}

	const body = scheduleRuleFormToBody(form);
	if (!body) return {ok: false, errors: {start_time: START_TIME_ERROR}};
	return {ok: true, body};
};