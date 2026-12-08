import React, {FC} from "react";
import {Link} from "react-router-dom";
import {HomeClubDates, HomeSectionStatus, HomeTodaySessionRow} from "../../hooks/useHomeDashboardData";
import {formatAttendanceSlotTimeRange} from "../../util/attendanceSessionDisplay";
import {clubWeekDayLabels, weekStripDayNumber} from "../../util/clubCalendar";
import {homeSessionPhaseClassName, homeSessionPhaseLabel} from "../../util/homeSessionDisplay";
import HomeSectionError from "./HomeSectionError";

export type TodayScheduleWidgetProps = {
	status: HomeSectionStatus;
	sessions: HomeTodaySessionRow[];
	clubDates: HomeClubDates;
	onRetry: () => void;
};

const WEEK_LABELS = clubWeekDayLabels();

const TodayScheduleWidget: FC<TodayScheduleWidgetProps> = ({status, sessions, clubDates, onRetry}) => {
	const loading = status === "loading" || status === "idle";

	return (
		<section className="dashboard-panel" aria-labelledby="home-today-schedule">
			<div className="dashboard-panel__head">
				<h3 className="dashboard-panel__title" id="home-today-schedule">
					Расписание на сегодня
				</h3>
				<Link className="btn btn--link" to="/schedule">
					Всё расписание →
				</Link>
			</div>

			<nav className="week-strip" aria-label="Дни текущей недели">
				{clubDates.weekDays.map((iso, index) => {
					const isToday = iso === clubDates.today;
					return (
						<Link
							key={iso}
							className={["week-strip__day", isToday ? "week-strip__day--today" : ""].filter(Boolean).join(" ")}
							to="/schedule"
							aria-current={isToday ? "date" : undefined}
						>
							<b>{WEEK_LABELS[index] ?? "—"}</b>
							{weekStripDayNumber(iso)}
						</Link>
					);
				})}
			</nav>

			{loading ? (
				<span className="home-skeleton-block" aria-busy="true" aria-label="Загрузка расписания"/>
			) : null}

			{status === "error" ? (
				<HomeSectionError message="Не удалось загрузить расписание." onRetry={onRetry}/>
			) : null}

			{status === "ready" && sessions.length === 0 ? (
				<p className="dashboard-panel__empty">На сегодня занятий нет</p>
			) : null}

			{status === "ready" && sessions.length > 0 ? (
				<ul className="training-list">
					{sessions.map(row => {
						const {summary, coachLabel, coachNames} = row;
						const time = formatAttendanceSlotTimeRange(summary.start_time, summary.end_time);
						const attendanceParams = new URLSearchParams();
						attendanceParams.set("session_id", String(summary.session_id));
						attendanceParams.set("occurrence_date", summary.occurrence_date);
						const attendanceHref = `/attendance/groups/${summary.group_id}?${attendanceParams.toString()}`;
						return (
							<li key={`${summary.session_id}-${summary.occurrence_date}`} className="training-row">
								<span className="training-row__time">{time}</span>
								<Link className="training-row__link" to={attendanceHref}>
									<div>
										<strong className="training-row__title">{summary.title}</strong>
										<small className="training-row__meta">
											{coachLabel}: {coachNames} · {summary.hall_name}
										</small>
									</div>
									<span className={homeSessionPhaseClassName(summary.session_phase)}>
										{homeSessionPhaseLabel(summary.session_phase)}
									</span>
								</Link>
							</li>
						);
					})}
				</ul>
			) : null}
		</section>
	);
};

export default TodayScheduleWidget;