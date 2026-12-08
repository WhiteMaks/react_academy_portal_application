import React, {FC} from "react";
import {Link} from "react-router-dom";
import {HomeGroupsSnapshot, HomeSectionStatus} from "../../hooks/useHomeDashboardData";
import {formatGroupCoachesNames, groupActivityStatusLabel, groupCoachesFieldLabel} from "../../util/groupDisplay";
import HomeSectionError from "./HomeSectionError";

export type PopularGroupsWidgetProps = {
	status: HomeSectionStatus;
	groups: HomeGroupsSnapshot | null;
	onRetry: () => void;
};

const PopularGroupsWidget: FC<PopularGroupsWidgetProps> = ({status, groups, onRetry}) => {
	const loading = status === "loading" || status === "idle";

	return (
		<section className="dashboard-panel" aria-labelledby="home-popular-groups">
			<div className="dashboard-panel__head">
				<h3 className="dashboard-panel__title" id="home-popular-groups">
					Популярные группы
				</h3>
				<Link className="btn btn--link" to="/groups">
					Все группы →
				</Link>
			</div>

			{loading ? <span className="home-skeleton-block" aria-busy="true" aria-label="Загрузка групп"/> : null}

			{status === "error" ? (
				<HomeSectionError message="Не удалось загрузить группы." onRetry={onRetry}/>
			) : null}

			{status === "ready" && groups && groups.top.length === 0 ? (
				<p className="home-empty-hint">
					Пока нет активных групп. <Link to="/groups">Создать группу</Link>
				</p>
			) : null}

			{status === "ready" && groups && groups.top.length > 0 ? (
				<div className="popular-group-grid">
					{groups.top.map(group => {
						const statusLabel = groupActivityStatusLabel(group.activity_status);
						const coachNames = formatGroupCoachesNames(group.coaches);
						const coachLabel = groupCoachesFieldLabel(group.coaches.length);
						return (
							<Link key={group.id} to={`/groups/${group.id}`} className="popular-group-card">
								<div className="popular-group-card__top">
									<div>
										<h4>{group.name}</h4>
										<p className="popular-group-card__coach">
											{coachLabel}: {coachNames}
										</p>
									</div>
									<span
										className={[
											"status-pill",
											statusLabel.active ? "status-pill--active" : "status-pill--muted"
										].join(" ")}
									>
										{statusLabel.text}
									</span>
								</div>
								<p className="popular-group-card__meta">
									<span>Участников:</span> {group.members_count}
								</p>
							</Link>
						);
					})}
				</div>
			) : null}
		</section>
	);
};

export default PopularGroupsWidget;