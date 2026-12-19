import React, {FC} from "react";
import {Link} from "react-router-dom";
import DashboardBirthdayItemV1 from "../../../api/models/dashboard/DashboardBirthdayItemV1";
import {HomeSectionStatus} from "../../hooks/useHomeDashboardData";
import {
	birthdayEmptyMessageRu,
	birthdayListHeadlineRu,
	birthdayListSubtitleRu,
	birthdayPersonDetailPath
} from "../../util/homeBirthdayDisplay";
import {AdminNavSvgIcon} from "../app_shell/adminNavIcons";
import HomeSectionError from "./HomeSectionError";

export type BirthdaysWidgetProps = {
	status: HomeSectionStatus;
	items: DashboardBirthdayItemV1[] | null;
	fromDate: string | null;
	toDate: string | null;
	onRetry: () => void;
};

const SKELETON_ROWS = [0, 1, 2] as const;

const BirthdaysWidget: FC<BirthdaysWidgetProps> = ({status, items, fromDate, toDate, onRetry}) => {
	const loading = status === "loading" || status === "idle";
	const readyItems = status === "ready" && items ? items : [];
	const isEmpty = status === "ready" && readyItems.length === 0;

	return (
		<section className="dashboard-panel" aria-labelledby="home-birthdays">
			<div className="dashboard-panel__head">
				<h3 className="dashboard-panel__title" id="home-birthdays">
					Дни рождения
				</h3>
			</div>

			{loading ? (
				<ul className="home-birthdays-skeleton" aria-busy="true" aria-label="Загрузка дней рождения">
					{SKELETON_ROWS.map(key => (
						<li key={key} className="home-birthdays-skeleton__row">
							<span className="home-birthdays-skeleton__icon" aria-hidden="true"/>
							<span className="home-birthdays-skeleton__text">
								<span className="home-birthdays-skeleton__line" aria-hidden="true"/>
								<span className="home-birthdays-skeleton__line--short" aria-hidden="true"/>
							</span>
						</li>
					))}
				</ul>
			) : null}

			{status === "error" ? (
				<HomeSectionError message="Не удалось загрузить дни рождения." onRetry={onRetry}/>
			) : null}

			{isEmpty ? (
				<p className="dashboard-panel__empty">
					{fromDate && toDate
						? birthdayEmptyMessageRu(fromDate, toDate)
						: "Нет дней рождения в выбранном периоде"}
				</p>
			) : null}

			{status === "ready" && readyItems.length > 0 ? (
				<ul className="activity-list activity-list--birthdays">
					{readyItems.map(item => {
						const iconKey = item.person_kind === "coach" ? "coaches" : "athletes";
						const iconModifier =
							item.person_kind === "coach"
								? "activity-list__icon--coach"
								: "activity-list__icon--athlete";
						return (
							<li key={`${item.person_kind}-${item.id}-${item.occurrence_date}`} className="activity-list__item">
								<Link to={birthdayPersonDetailPath(item)}>
									<span className={`activity-list__icon ${iconModifier}`} aria-hidden="true">
										<AdminNavSvgIcon iconKey={iconKey}/>
									</span>
									<span className="activity-list__body">
										<b>{birthdayListHeadlineRu(item)}</b>
										<small>{birthdayListSubtitleRu(item)}</small>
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

export default BirthdaysWidget;