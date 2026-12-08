import React, {FC, useMemo, useState} from "react";
import {Link} from "react-router-dom";
import AttendanceSessionSummaryV1Response from "../../../api/models/attendance/AttendanceSessionSummaryV1Response";
import GetPaymentsOverviewV1Response from "../../../api/models/payments/GetPaymentsOverviewV1Response";
import {HomeSectionStatus} from "../../hooks/useHomeDashboardData";
import {AdminNavSvgIcon} from "../app_shell/adminNavIcons";
import HomeSectionError from "./HomeSectionError";

export type AttentionListWidgetProps = {
	status: HomeSectionStatus;
	overview: GetPaymentsOverviewV1Response | null;
	yesterdayUnclosed: AttendanceSessionSummaryV1Response[];
	yesterdayIso: string;
	onRetry: () => void;
};

const VISIBLE_MAX = 3;

const AttentionListWidget: FC<AttentionListWidgetProps> = ({
	status,
	overview,
	yesterdayUnclosed,
	yesterdayIso,
	onRetry
}) => {
	const [showAll, setShowAll] = useState(false);
	const loading = status === "loading" || status === "idle";

	const attentionMeta = useMemo(() => {
		if (!overview) {
			return {taskCount: 0, visible: [] as React.ReactNode[], hiddenCount: 0};
		}

		const items: React.ReactNode[] = [];

		const paymentAthleteIds = new Set<number>();
		for (const row of overview.negative_balance) paymentAthleteIds.add(row.athlete_id);
		for (const row of overview.no_coverage) paymentAthleteIds.add(row.athlete_id);

		if (paymentAthleteIds.size > 0) {
			items.push(
				<li key="negative_balance" className="activity-list__item">
					<Link to="/payments">
						<span className="activity-list__icon activity-list__icon--payment" aria-hidden="true">
							<AdminNavSvgIcon iconKey="payments"/>
						</span>
						<span className="activity-list__body">
							<b>Есть задолженности</b>
							<small>Спортсменов: {paymentAthleteIds.size}</small>
						</span>
					</Link>
				</li>
			);
		}

		if (overview.subscription_expiring.length > 0) {
			items.push(
				<li key="subscription_expiring" className="activity-list__item">
					<Link to="/payments">
						<span className="activity-list__icon activity-list__icon--subscription" aria-hidden="true">
							<AdminNavSvgIcon iconKey="schedule"/>
						</span>
						<span className="activity-list__body">
							<b>Скоро истекает абонемент</b>
							<small>Спортсменов: {overview.subscription_expiring.length}</small>
						</span>
					</Link>
				</li>
			);
		}

		for (const session of yesterdayUnclosed) {
			const params = new URLSearchParams();
			params.set("session_id", String(session.session_id));
			params.set("occurrence_date", yesterdayIso);
			const href = `/attendance/groups/${session.group_id}?${params.toString()}`;
			items.push(
				<li key={`attendance-${session.session_id}`} className="activity-list__item">
					<Link to={href}>
						<span className="activity-list__icon activity-list__icon--attendance" aria-hidden="true">
							<AdminNavSvgIcon iconKey="attendance"/>
						</span>
						<span className="activity-list__body">
							<b>Не закрыта посещаемость</b>
							<small>
								{session.title} · вчера
							</small>
						</span>
					</Link>
				</li>
			);
		}

		const taskCount = items.length;
		const visible = showAll ? items : items.slice(0, VISIBLE_MAX);
		const hiddenCount = showAll ? 0 : Math.max(0, items.length - VISIBLE_MAX);

		return {taskCount, visible, hiddenCount};
	}, [overview, showAll, yesterdayIso, yesterdayUnclosed]);

	return (
		<section className="dashboard-panel" aria-labelledby="home-attention">
			<div className="dashboard-panel__head">
				<h3 className="dashboard-panel__title" id="home-attention">
					Требует внимания
				</h3>
				{status === "ready" ? (
					<span className="status-pill status-pill--attention dashboard-panel__meta">
						{attentionMeta.taskCount} задач
					</span>
				) : (
					<span className="status-pill status-pill--attention dashboard-panel__meta">— задач</span>
				)}
			</div>

			{loading ? (
				<>
					<span className="home-skeleton-row" aria-busy="true"/>
					<span className="home-skeleton-row"/>
				</>
			) : null}

			{status === "error" ? (
				<HomeSectionError message="Не удалось загрузить список внимания." onRetry={onRetry}/>
			) : null}

			{status === "ready" && attentionMeta.taskCount === 0 ? (
				<p className="activity-list__ok">Всё в порядке</p>
			) : null}

			{status === "ready" && attentionMeta.taskCount > 0 ? (
				<>
					<ul className="activity-list">{attentionMeta.visible}</ul>
					{attentionMeta.hiddenCount > 0 ? (
						<button type="button" className="activity-list__more" onClick={() => setShowAll(true)}>
							Ещё {attentionMeta.hiddenCount}
						</button>
					) : null}
				</>
			) : null}
		</section>
	);
};

export default AttentionListWidget;