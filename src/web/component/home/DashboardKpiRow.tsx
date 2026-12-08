import React, {FC} from "react";
import {HomeKpiSnapshot, HomeSectionStatus} from "../../hooks/useHomeDashboardData";
import {AdminNavSvgIcon} from "../app_shell/adminNavIcons";
import HomeSectionError from "./HomeSectionError";

export type DashboardKpiRowProps = {
	status: HomeSectionStatus;
	kpi: HomeKpiSnapshot | null;
	onRetry: () => void;
};

const formatValue = (status: HomeSectionStatus, value: number | undefined): string => {
	if (status === "loading" || status === "idle") return "—";
	if (status === "error" || value === undefined) return "—";
	return String(value);
};

const DashboardKpiRow: FC<DashboardKpiRowProps> = ({status, kpi, onRetry}) => {
	if (status === "loading" || status === "idle") {
		return (
			<div className="home-skeleton-stats" aria-busy="true" aria-label="Загрузка показателей">
				<span className="home-skeleton-stat"/>
				<span className="home-skeleton-stat"/>
				<span className="home-skeleton-stat"/>
				<span className="home-skeleton-stat"/>
			</div>
		);
	}

	if (status === "error") {
		return (
			<HomeSectionError message="Не удалось загрузить показатели." onRetry={onRetry}/>
		);
	}

	const athletesFoot =
		kpi && kpi.athletesTotal === 0 ? (
			<p className="stat-card__foot">Создайте первого спортсмена</p>
		) : (
			<p className="stat-card__foot"/>
		);

	const groupsFoot =
		kpi && kpi.groupsTotal === 0 ? (
			<p className="stat-card__foot">Создайте первую группу</p>
		) : (
			<p className="stat-card__foot"/>
		);

	return (
		<section aria-labelledby="home-kpi-heading">
			<h2 id="home-kpi-heading" className="visually-hidden">
				Показатели клуба
			</h2>
			<div className="stat-cards">
				<article className="stat-card">
					<span className="stat-card__icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="athletes"/>
					</span>
					<p className="stat-card__label">Спортсмены</p>
					<p className="stat-card__value">{formatValue(status, kpi?.athletesTotal)}</p>
					{athletesFoot}
				</article>
				<article className="stat-card">
					<span className="stat-card__icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="coaches"/>
					</span>
					<p className="stat-card__label">Тренеры</p>
					<p className="stat-card__value">{formatValue(status, kpi?.coachesTotal)}</p>
					<p className="stat-card__foot"/>
				</article>
				<article className="stat-card">
					<span className="stat-card__icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="groups"/>
					</span>
					<p className="stat-card__label">Группы</p>
					<p className="stat-card__value">{formatValue(status, kpi?.groupsTotal)}</p>
					{groupsFoot}
				</article>
				<article className="stat-card">
					<span className="stat-card__icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="payments"/>
					</span>
					<p className="stat-card__label">Нужна оплата</p>
					<p className="stat-card__value">{formatValue(status, kpi?.paymentAttentionCount)}</p>
					{(kpi?.paymentAttentionCount ?? 0) > 0 ? (
						<p className="stat-card__foot stat-card__foot--warn">Без покрытия и с минусом на балансе</p>
					) : (
						<p className="stat-card__foot"/>
					)}
				</article>
			</div>
		</section>
	);
};

export default DashboardKpiRow;