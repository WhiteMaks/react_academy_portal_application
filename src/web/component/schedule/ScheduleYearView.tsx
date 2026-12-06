import React, {FC, useMemo} from "react";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import {parseIsoDate} from "../../util/athleteDisplay";
import {monthNameRu, trainingsWord} from "../../util/scheduleCalendar";

export type ScheduleYearViewProps = {
	anchorDate: string;
	events: ScheduleEventV1Response[];
	onOpenMonth: (year: number, monthIndex0: number) => void;
};

const busyClass = (count: number): string => {
	if (count >= 8) return "schedule-year__mini-day--busy-strong";
	if (count >= 3) return "schedule-year__mini-day--busy";
	return "";
};

/** Демо-сетка 7 ячеек на месяц — плотность по числу событий в месяце. */
const miniPattern = (monthTotal: number): number[] => {
	const cap = Math.min(monthTotal, 28);
	const pattern = [0, 0, 0, 0, 0, 0, 0];
	let left = cap;
	let i = 0;
	while (left > 0 && i < 7) {
		const chunk = Math.min(4, left);
		pattern[i] = chunk;
		left -= chunk;
		i += 1;
	}
	return pattern;
};

const ScheduleYearView: FC<ScheduleYearViewProps> = ({anchorDate, events, onOpenMonth}) => {
	const anchor = parseIsoDate(anchorDate);
	const year = anchor?.getUTCFullYear() ?? new Date().getFullYear();

	const countsByMonth = useMemo(() => {
		const arr = Array.from({length: 12}, () => 0);
		for (const event of events) {
			const d = parseIsoDate(event.occurrence_date);
			if (!d || d.getUTCFullYear() !== year) continue;
			arr[d.getUTCMonth()] += 1;
		}
		return arr;
	}, [events, year]);

	const monthsWithEvents = useMemo(
		() => countsByMonth.map((count, index) => ({count, index})).filter(item => item.count > 0),
		[countsByMonth]
	);

	return (
		<section
			className="schedule-panel"
			id="schedule-view-year"
			data-schedule-view="year"
			aria-labelledby="view-year"
		>
			<div className="schedule-year__grid" aria-label={`Календарь ${year} по месяцам`}>
				{countsByMonth.map((count, monthIndex0) => {
					const pattern = miniPattern(count);
					return (
						<button
							type="button"
							key={monthIndex0}
							className="schedule-year__mini"
							title="Переход в режим Месяц"
							onClick={() => onOpenMonth(year, monthIndex0)}
						>
							<h3>{monthNameRu(monthIndex0)}</h3>
							<div className="schedule-year__mini-grid" aria-hidden="true">
								{pattern.map((slot, idx) => (
									<span
										key={idx}
										className={["schedule-year__mini-day", busyClass(slot)].filter(Boolean).join(" ")}
									/>
								))}
							</div>
						</button>
					);
				})}
			</div>
			<div className="schedule-year__agenda" aria-label="Сводка по месяцам (tablet)">
				{monthsWithEvents.map(item => (
					<button
						type="button"
						key={item.index}
						className="schedule-year__agenda-item"
						onClick={() => onOpenMonth(year, item.index)}
					>
						<span>{monthNameRu(item.index)}</span>
						<span>
							{item.count} {trainingsWord(item.count)}
						</span>
					</button>
				))}
			</div>
		</section>
	);
};

export default ScheduleYearView;