import React, {FC, useMemo} from "react";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import ScheduleEventCard from "./ScheduleEventCard";
import {addDaysIso, formatWeekdayHead, startOfWeekMondayIso} from "../../util/scheduleCalendar";
import {computeOverlapIds, eventKey, eventsForDate} from "../../util/scheduleEventLogic";

export type ScheduleWeekViewProps = {
	anchorDate: string;
	events: ScheduleEventV1Response[];
	inactiveGroupIds: Set<number>;
	selectedEvent: ScheduleEventV1Response | null;
	onSelectEvent: (event: ScheduleEventV1Response) => void;
};

const ScheduleWeekView: FC<ScheduleWeekViewProps> = ({
	anchorDate,
	events,
	inactiveGroupIds,
	selectedEvent,
	onSelectEvent
}) => {
	const weekStart = startOfWeekMondayIso(anchorDate);
	const days = useMemo(
		() => Array.from({length: 7}, (_, i) => addDaysIso(weekStart, i)),
		[weekStart]
	);
	const overlaps = useMemo(() => computeOverlapIds(events), [events]);
	const selectedKey = selectedEvent ? eventKey(selectedEvent) : null;

	return (
		<section
			className="schedule-panel"
			id="schedule-view-week"
			data-schedule-view="week"
			aria-labelledby="view-week"
		>
			<div className="schedule-week">
				{days.map(iso => {
					const head = formatWeekdayHead(iso);
					const dayEvents = eventsForDate(events, iso);
					const colSelected = selectedEvent?.occurrence_date === iso;
					return (
						<div
							className={["schedule-week__col", colSelected ? "schedule-week__col--selected" : ""]
								.filter(Boolean)
								.join(" ")}
							key={iso}
						>
							<p
								className={[
									"schedule-week__head",
									head.today ? "schedule-week__head--today" : ""
								]
									.filter(Boolean)
									.join(" ")}
							>
								{head.short} <b>{head.day}</b>
							</p>
							<div className="schedule-week__stack">
								{dayEvents.length === 0 ? (
									<p className="schedule-event__meta" style={{padding: "8px 4px", textAlign: "center"}}>
										—
									</p>
								) : (
									dayEvents.map(event => {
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
									})
								)}
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
};

export default ScheduleWeekView;