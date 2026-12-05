import React, {FC} from "react";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import {formatGroupCoachName} from "../../util/groupDisplay";
import {formatScheduleTimeRange} from "../../util/groupScheduleDisplay";
import {eventKey, formatEventAriaLabel} from "../../util/scheduleEventLogic";

export type ScheduleEventCardProps = {
	event: ScheduleEventV1Response;
	overlap?: boolean;
	inactiveGroup?: boolean;
	selected?: boolean;
	onSelect: (event: ScheduleEventV1Response) => void;
};

const ScheduleEventCard: FC<ScheduleEventCardProps> = ({
	event,
	overlap,
	inactiveGroup,
	selected,
	onSelect
}) => {
	const coachName = formatGroupCoachName(
		event.coach.first_name,
		event.coach.last_name,
		event.coach.patronymic
	);
	const className = [
		"schedule-event",
		overlap ? "schedule-event--overlap" : "",
		inactiveGroup ? "schedule-event--inactive" : "",
		selected ? "schedule-event--selected" : ""
	]
		.filter(Boolean)
		.join(" ");

	const meta =
		overlap
			? "Пересечение по залу"
			: inactiveGroup
				? `${event.hall.branch_name} · группа неактивна`
				: event.recurrence === "once"
					? "Правило: разово"
					: event.hall.branch_name;

	return (
		<button
			type="button"
			className={className}
			data-group-id={event.group_id}
			data-rule-id={event.rule_id}
			aria-pressed={selected}
			aria-label={formatEventAriaLabel(event)}
			onClick={() => onSelect(event)}
		>
			<span className="schedule-event__title">{event.group_name}</span>
			<span className="schedule-event__time">
				{formatScheduleTimeRange(event.start_time, event.end_time)}
			</span>
			<span className="schedule-event__hall">{event.hall.name}</span>
			{meta ? <span className="schedule-event__meta">{meta}</span> : null}
			<span className="schedule-event__coach">{coachName}</span>
		</button>
	);
};

export default ScheduleEventCard;
export {eventKey};