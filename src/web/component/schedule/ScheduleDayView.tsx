import React, {FC, useMemo} from "react";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import ScheduleEventCard from "./ScheduleEventCard";
import {computeOverlapIds, eventKey, eventsForDate, groupEventsByStartTime} from "../../util/scheduleEventLogic";

export type ScheduleDayViewProps = {
	anchorDate: string;
	events: ScheduleEventV1Response[];
	inactiveGroupIds: Set<number>;
	selectedEvent: ScheduleEventV1Response | null;
	onSelectEvent: (event: ScheduleEventV1Response) => void;
};

const ScheduleDayView: FC<ScheduleDayViewProps> = ({
	anchorDate,
	events,
	inactiveGroupIds,
	selectedEvent,
	onSelectEvent
}) => {
	const dayEvents = useMemo(() => eventsForDate(events, anchorDate), [anchorDate, events]);
	const overlaps = useMemo(() => computeOverlapIds(dayEvents), [dayEvents]);
	const slots = useMemo(() => groupEventsByStartTime(dayEvents), [dayEvents]);
	const selectedKey = selectedEvent ? eventKey(selectedEvent) : null;

	return (
		<section
			className="schedule-panel"
			id="schedule-view-day"
			data-schedule-view="day"
			aria-labelledby="view-day"
		>
			<div className="schedule-day">
				{slots.map(slot => {
					const slotSelected =
						selectedKey !== null && slot.events.some(event => eventKey(event) === selectedKey);
					return (
					<div
						className={["schedule-day__slot", slotSelected ? "schedule-day__slot--selected" : ""]
							.filter(Boolean)
							.join(" ")}
						key={slot.time}
					>
						<span className="schedule-day__time">{slot.time}</span>
						<div
							className={[
								"schedule-day__body",
								slot.events.length > 1 ? "schedule-day__body--stack" : ""
							]
								.filter(Boolean)
								.join(" ")}
						>
							{slot.events.map(event => {
								const key = eventKey(event);
								return (
									<ScheduleEventCard
										key={key}
										event={event}
										overlap={overlaps.has(key)}
										inactiveGroup={inactiveGroupIds.has(event.group_id)}
										selected={selectedKey === key}
										onSelect={onSelectEvent}
									/>
								);
							})}
						</div>
					</div>
					);
				})}
			</div>
		</section>
	);
};

export default ScheduleDayView;