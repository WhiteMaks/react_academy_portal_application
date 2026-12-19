import React, {FC, useCallback, useMemo} from "react";
import {Link} from "react-router-dom";
import {useGlobalDispatch} from "../../data/state/store";
import {logoutUser} from "../../data/state/user/UserTokenReducer";
import {CrumbSegment, useShellPageChrome} from "../component/app_shell/ShellChromeContext";
import AttentionListWidget from "../component/home/AttentionListWidget";
import BirthdaysWidget from "../component/home/BirthdaysWidget";
import DashboardKpiRow from "../component/home/DashboardKpiRow";
import PopularGroupsWidget from "../component/home/PopularGroupsWidget";
import QuickActionsWidget from "../component/home/QuickActionsWidget";
import TodayScheduleWidget from "../component/home/TodayScheduleWidget";
import {useHomeDashboardData} from "../hooks/useHomeDashboardData";

const HomeDashboardPage: FC = () => {
	const dispatch = useGlobalDispatch();
	const onUnauthorized = useCallback(() => {
		void dispatch(logoutUser());
	}, [dispatch]);

	const homeCrumb = useMemo<CrumbSegment[]>(() => [{label: "Главная"}], []);

	useShellPageChrome({
		mobileTitle: "Главная",
		crumbTrail: homeCrumb
	});

	const data = useHomeDashboardData(onUnauthorized);

	return (
		<div className="home-dashboard" id="home-root">
			<header className="page-head">
				<div>
					<h1>Главная</h1>
					<p className="page-head__sub">Сводка по работе Академии Единоборств</p>
				</div>
				<div className="page-head__actions">
					<Link className="btn btn--gold" to="/athletes?create=1">
						＋ Добавить спортсмена
					</Link>
				</div>
			</header>

			<DashboardKpiRow status={data.kpiStatus} kpi={data.kpi} onRetry={data.retryKpi}/>

			<div className="dashboard-grid">
				<div className="dashboard-grid__main">
					<TodayScheduleWidget
						status={data.scheduleStatus}
						sessions={data.todaySessions}
						clubDates={data.clubDates}
						onRetry={data.retrySchedule}
					/>
					<PopularGroupsWidget
						status={data.groupsStatus}
						groups={data.groups}
						onRetry={data.retryGroups}
					/>
				</div>
				<aside className="dashboard-grid__aside">
					<QuickActionsWidget/>
					<BirthdaysWidget
						status={data.birthdaysStatus}
						items={data.birthdays}
						fromDate={data.birthdaysFromDate}
						toDate={data.birthdaysToDate}
						onRetry={data.retryBirthdays}
					/>
					<AttentionListWidget
						status={data.attentionStatus}
						overview={data.paymentsOverview}
						yesterdayUnclosed={data.yesterdayUnclosed}
						yesterdayIso={data.clubDates.yesterday}
						onRetry={data.retryAttention}
					/>
				</aside>
			</div>
		</div>
	);
};

export default HomeDashboardPage;