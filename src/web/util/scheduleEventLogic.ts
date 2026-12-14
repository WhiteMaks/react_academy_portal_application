import ScheduleEventV1Response from "../../api/models/schedule/ScheduleEventV1Response";
import {formatGroupCoachesNames} from "./groupDisplay";
import {formatScheduleTimeToken} from "./groupScheduleDisplay";
import {formatScheduleEventOccurrenceLabel} from "./scheduleCalendar";
import {isOccurrenceOnOrAfterClubToday, sessionSlotStatusLabel} from "./groupTrainingSessions";

const timeToMinutes = (raw: string): number => {
	const token = formatScheduleTimeToken(raw);
	const [h, m] = token.split(":").map(Number);
	return h * 60 + m;
};

const timesOverlap = (a: ScheduleEventV1Response, b: ScheduleEventV1Response): boolean => {
	const a0 = timeToMinutes(a.start_time);
	const a1 = timeToMinutes(a.end_time);
	const b0 = timeToMinutes(b.start_time);
	const b1 = timeToMinutes(b.end_time);
	return a0 < b1 && b0 < a1;
};

export const sortEventsByTime = (events: ScheduleEventV1Response[]): ScheduleEventV1Response[] =>
	[...events].sort((a, b) => {
		const byDate = a.occurrence_date.localeCompare(b.occurrence_date);
		if (byDate !== 0) return byDate;
		const byStart = formatScheduleTimeToken(a.start_time).localeCompare(formatScheduleTimeToken(b.start_time));
		if (byStart !== 0) return byStart;
		return a.group_name.localeCompare(b.group_name, "ru");
	});

export const eventsForDate = (events: ScheduleEventV1Response[], iso: string): ScheduleEventV1Response[] =>
	sortEventsByTime(events.filter(event => event.occurrence_date === iso));

export const computeOverlapIds = (events: ScheduleEventV1Response[]): Set<string> => {
	const overlaps = new Set<string>();
	for (let i = 0; i < events.length; i++) {
		for (let j = i + 1; j < events.length; j++) {
			const a = events[i];
			const b = events[j];
			if (a.occurrence_date !== b.occurrence_date) continue;
			if (a.hall.id !== b.hall.id) continue;
			if (!timesOverlap(a, b)) continue;
			overlaps.add(eventKey(a));
			overlaps.add(eventKey(b));
		}
	}
	return overlaps;
};

export const eventKey = (event: ScheduleEventV1Response): string =>
	`${event.rule_id}-${event.occurrence_date}-${event.start_time}`;

export const groupEventsByStartTime = (
	events: ScheduleEventV1Response[]
): {time: string; events: ScheduleEventV1Response[]}[] => {
	const map = new Map<string, ScheduleEventV1Response[]>();
	for (const event of sortEventsByTime(events)) {
		const key = formatScheduleTimeToken(event.start_time);
		const bucket = map.get(key);
		if (bucket) bucket.push(event);
		else map.set(key, [event]);
	}
	return Array.from(map.entries()).map(([time, list]) => ({time, events: list}));
};

export const formatEventAriaLabel = (event: ScheduleEventV1Response): string => {
	const time = `${formatScheduleTimeToken(event.start_time)}–${formatScheduleTimeToken(event.end_time)}`;
	const coach = formatGroupCoachesNames(event.coaches);
	const cancelledSuffix = event.cancelled ? ", отменено" : "";
	return `${event.group_name}, ${time}, ${event.hall.name}, ${coach}${cancelledSuffix}`;
};

export const canMutateScheduleOccurrence = (event: ScheduleEventV1Response): boolean =>
	isOccurrenceOnOrAfterClubToday(event.occurrence_date);

export const formatEventPopoverMetaWithStatus = (event: ScheduleEventV1Response): string => {
	const base = formatEventPopoverMeta(event);
	if (!event.cancelled) return base;
	return `${base} · ${sessionSlotStatusLabel("cancelled")}`;
};

export const formatEventPopoverMeta = (event: ScheduleEventV1Response): string => {
	const time = `${formatScheduleTimeToken(event.start_time)}–${formatScheduleTimeToken(event.end_time)}`;
	return `${formatScheduleEventOccurrenceLabel(event.occurrence_date)} · ${time} · ${event.hall.name}`;
};