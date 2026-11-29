import React, {FC, useEffect, useMemo, useState} from "react";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import ScheduleEventCard from "./ScheduleEventCard";
import {
	buildMonthGrid,
	formatMonthDayTitle,
	todayIsoLocal,
	trainingsWord,
	WEEKDAY_SHORT
} from "../../util/scheduleCalendar";
import {computeOverlapIds, eventKey, eventsForDate} from "../../util/scheduleEventLogic";

const MAX_DOTS = 3;

export type ScheduleMonthViewProps = {
	anchorDate: string;
	events: ScheduleEventV1Response[];
	inactiveGroupIds: Set<number>;
	selectedEvent: ScheduleEventV1Response | null;
	onSelectEvent: (event: ScheduleEventV1Response) => void;
};

const ScheduleMonthView: FC<ScheduleMonthViewProps> = ({
	anchorDate,
	events,
	inactiveGroupIds,
	selectedEvent,
	onSelectEvent
}) => {
	const grid = useMemo(() => buildMonthGrid(anchorDate), [anchorDate]);
	const [selectedDay, setSelectedDay] = useState(anchorDate);
	const today = todayIsoLocal();

	useEffect(() => {
		setSelectedDay(anchorDate);
	}, [anchorDate]);

	useEffect(() => {
		if (selectedEvent) {
			setSelectedDay(selectedEvent.occurrence_date);
		}
	}, [selectedEvent]);

	const overlaps = useMemo(
		() => computeOverlapIds(eventsForDate(events, selectedDay)),
		[events, selectedDay]
	);
	const dayEvents = useMemo(() => eventsForDate(events, selectedDay), [events, selectedDay]);
	const countsByDate = useMemo(() => {
		const map = new Map<string, number>();
		for (const event of events) {
			map.set(event.occurrence_date, (map.get(event.occurrence_date) ?? 0) + 1);
		}
		return map;
	}, [events]);

	const selectedKey = selectedEvent ? eventKey(selectedEvent) : null;

	const detailBranch =
		dayEvents[0]?.hall.branch_name?.trim() || "—";

	return (
		<section
			className="schedule-panel"
			id="schedule-view-month"
			data-schedule-view="month"
			aria-labelledby="view-month"
		>
			<div className="schedule-month-layout">
				<div>
					<div className="schedule-month" aria-label={formatMonthDayTitle(anchorDate).replace(/^[^,]+,\s*/, "")}>
						{WEEKDAY_SHORT.map(day => (
							<p className="schedule-month__weekday" key={day}>
								{day}
							</p>
						))}
						{grid.map(cell => {
							const count = countsByDate.get(cell.iso) ?? 0;
							const dots = Math.min(count, MAX_DOTS);
							const extra = count > MAX_DOTS ? count - MAX_DOTS : 0;
							return (
								<button
									type="button"
									key={cell.iso}
									className={[
										"schedule-month__cell",
										cell.muted ? "schedule-month__cell--muted" : "",
										cell.iso === today ? "schedule-month__cell--today" : "",
										cell.iso === selectedDay ? "schedule-month__cell--selected" : "",
										selectedEvent?.occurrence_date === cell.iso
											? "schedule-month__cell--event-picked"
											: ""
									]
										.filter(Boolean)
										.join(" ")}
									aria-pressed={cell.iso === selectedDay}
									onClick={() => setSelectedDay(cell.iso)}
								>
									<span className="schedule-month__daynum">{cell.dayNum}</span>
									{count > 0 ? (
										<span className="schedule-month__dots">
											{Array.from({length: dots}, (_, i) => (
												<span
													key={i}
													className={[
														"schedule-month__dot",
														extra > 0 && i === dots - 1 ? "schedule-month__dot--extra" : ""
													]
														.filter(Boolean)
														.join(" ")}
													aria-hidden="true"
												/>
											))}
										</span>
									) : null}
									{extra > 0 ? <span className="schedule-month__more">+{extra}</span> : null}
								</button>
							);
						})}
					</div>
				</div>
				<aside className="schedule-month-detail" aria-label="События выбранного дня">
					<h2>{formatMonthDayTitle(selectedDay)}</h2>
					<p>
						{dayEvents.length} {trainingsWord(dayEvents.length)}
						{dayEvents.length > 0 ? ` · ${detailBranch}` : ""}
					</p>
					{dayEvents.map(event => {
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
				</aside>
			</div>
		</section>
	);
};

export default ScheduleMonthView;