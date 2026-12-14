import GroupTrainingSessionSlotV1 from "../../api/models/group/GroupTrainingSessionSlotV1";
import GroupTrainingSessionV1Response from "../../api/models/group/GroupTrainingSessionV1Response";
import ScheduleEventV1Response from "../../api/models/schedule/ScheduleEventV1Response";
import {formatDateRu, parseIsoDate} from "./athleteDisplay";
import {addDaysIso, WEEKDAY_SHORT} from "./scheduleCalendar";
import {todayIsoInClubTz} from "./clubCalendar";

export const GROUP_SESSIONS_PERIOD_DAYS = 28;

export const defaultGroupSessionsPeriod = (): {from: string; to: string} => {
	const from = todayIsoInClubTz();
	return {from, to: addDaysIso(from, GROUP_SESSIONS_PERIOD_DAYS)};
};

export const groupTrainingSessionSlotKey = (slot: GroupTrainingSessionSlotV1): string =>
	`${slot.rule_id}-${slot.occurrence_date}-${slot.start_time}`;

export const groupTrainingSessionRowKey = (session: GroupTrainingSessionV1Response): string =>
	groupTrainingSessionSlotKey({
		rule_id: session.rule_id,
		occurrence_date: session.occurrence_date,
		start_time: session.start_time
	});

export const scheduleEventToSlot = (event: ScheduleEventV1Response): GroupTrainingSessionSlotV1 => ({
	rule_id: event.rule_id,
	occurrence_date: event.occurrence_date,
	start_time: event.start_time
});

export const formatGroupSessionDateCell = (occurrenceDate: string): string => {
	const date = parseIsoDate(occurrenceDate);
	if (!date) return formatDateRu(occurrenceDate);
	const dow = date.getUTCDay();
	const idx = dow === 0 ? 6 : dow - 1;
	return `${formatDateRu(occurrenceDate)} · ${WEEKDAY_SHORT[idx]}`;
};

export const isOccurrenceOnOrAfterClubToday = (occurrenceDate: string): boolean =>
	occurrenceDate.localeCompare(todayIsoInClubTz()) >= 0;

export const sessionSlotStatusLabel = (status: "scheduled" | "cancelled"): string =>
	status === "cancelled" ? "Отменено" : "Запланировано";

export const sessionSlotStatusClassName = (status: "scheduled" | "cancelled"): string =>
	`session-slot-status session-slot-status--${status === "cancelled" ? "cancelled" : "scheduled"}`;