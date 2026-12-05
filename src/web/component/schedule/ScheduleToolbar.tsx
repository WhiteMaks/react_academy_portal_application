import React, {ChangeEvent, FC} from "react";
import ScheduleFilterBranchOptionV1 from "../../../api/models/schedule/ScheduleFilterBranchOptionV1";
import ScheduleFilterCoachOptionV1 from "../../../api/models/schedule/ScheduleFilterCoachOptionV1";
import ScheduleFilterHallOptionV1 from "../../../api/models/schedule/ScheduleFilterHallOptionV1";
import {ScheduleFilters} from "./useScheduleUrlState";
import {formatSchedulePeriodLabel, ScheduleViewMode} from "../../util/scheduleCalendar";
import {formatGroupCoachName} from "../../util/groupDisplay";

export type ScheduleToolbarProps = {
	view: ScheduleViewMode;
	rangeFrom: string;
	rangeTo: string;
	filters: ScheduleFilters;
	branches: ScheduleFilterBranchOptionV1[];
	halls: ScheduleFilterHallOptionV1[];
	coaches: ScheduleFilterCoachOptionV1[];
	dictionariesLoading: boolean;
	onViewChange: (view: ScheduleViewMode) => void;
	onFiltersChange: (next: Partial<ScheduleFilters>) => void;
	onToday: () => void;
	onPrev: () => void;
	onNext: () => void;
};

const VIEW_TABS: {mode: ScheduleViewMode; label: string; id: string; panelId: string}[] = [
	{mode: "day", label: "День", id: "view-day", panelId: "schedule-view-day"},
	{mode: "week", label: "Неделя", id: "view-week", panelId: "schedule-view-week"},
	{mode: "month", label: "Месяц", id: "view-month", panelId: "schedule-view-month"},
	{mode: "year", label: "Год", id: "view-year", panelId: "schedule-view-year"}
];

const ScheduleToolbar: FC<ScheduleToolbarProps> = ({
	view,
	rangeFrom,
	rangeTo,
	filters,
	branches,
	halls,
	coaches,
	dictionariesLoading,
	onViewChange,
	onFiltersChange,
	onToday,
	onPrev,
	onNext
}) => {
	const filteredHalls = filters.branchId
		? halls.filter(hall => hall.branch_id === filters.branchId)
		: halls;

	const handleBranch = (event: ChangeEvent<HTMLSelectElement>) => {
		const raw = event.target.value;
		const branchId = raw ? Number(raw) : undefined;
		const hallStillValid =
			branchId === undefined || filters.hallId === undefined
				? true
				: filteredHalls.some(h => h.id === filters.hallId);
		onFiltersChange({
			branchId,
			hallId: hallStillValid ? filters.hallId : undefined
		});
	};

	const periodLabel = formatSchedulePeriodLabel(view, rangeFrom, rangeTo);

	return (
		<div className="schedule-toolbar">
			<div className="schedule-toolbar__filters data-table-toolbar" role="group" aria-label="Фильтры расписания">
				<label className="academy-field academy-field--branch">
					<span className="academy-field__label">Филиал</span>
					<select
						className="academy-field__control academy-field__control--toolbar"
						name="branch_id"
						aria-label="Фильтр по филиалу"
						value={filters.branchId ?? ""}
						disabled={dictionariesLoading}
						onChange={handleBranch}
					>
						<option value="">Все филиалы</option>
						{branches.map(branch => (
							<option key={branch.id} value={branch.id}>
								{branch.name}
							</option>
						))}
					</select>
				</label>
				<label className="academy-field academy-field--hall">
					<span className="academy-field__label">Зал</span>
					<select
						className="academy-field__control academy-field__control--toolbar"
						name="hall_id"
						aria-label="Фильтр по залу"
						value={filters.hallId ?? ""}
						disabled={dictionariesLoading}
						onChange={event => {
							const raw = event.target.value;
							onFiltersChange({hallId: raw ? Number(raw) : undefined});
						}}
					>
						<option value="">Все залы</option>
						{filteredHalls.map(hall => (
							<option key={hall.id} value={hall.id}>
								{hall.name}
							</option>
						))}
					</select>
				</label>
				<label className="academy-field academy-field--coach">
					<span className="academy-field__label">Тренер</span>
					<select
						className="academy-field__control academy-field__control--toolbar"
						name="coach_id"
						aria-label="Фильтр по тренеру"
						value={filters.coachId ?? ""}
						disabled={dictionariesLoading}
						onChange={event => {
							const raw = event.target.value;
							onFiltersChange({coachId: raw ? Number(raw) : undefined});
						}}
					>
						<option value="">Все тренеры</option>
						{coaches.map(coach => (
							<option key={coach.id} value={coach.id}>
								{formatGroupCoachName(coach.first_name, coach.last_name, coach.patronymic)}
							</option>
						))}
					</select>
				</label>
			</div>
			<label className="schedule-toolbar__inactive">
				<input
					type="checkbox"
					name="show_inactive"
					value="1"
					checked={filters.showInactive}
					aria-describedby="schedule-inactive-hint"
					onChange={event => onFiltersChange({showInactive: event.target.checked})}
				/>
				<span>Показать неактивные группы</span>
			</label>
			<p className="academy-field__hint" id="schedule-inactive-hint" hidden>
				По умолчанию только активные группы (activity_status=active)</p>

			<div className="schedule-toolbar__nav">
				<div className="schedule-view-tabs" role="tablist" aria-label="Масштаб календаря">
					{VIEW_TABS.map(tab => (
						<button
							key={tab.mode}
							type="button"
							className={[
								"schedule-view-tab",
								view === tab.mode ? "schedule-view-tab--active" : ""
							]
								.filter(Boolean)
								.join(" ")}
							role="tab"
							id={tab.id}
							aria-selected={view === tab.mode}
							aria-controls={tab.panelId}
							onClick={() => onViewChange(tab.mode)}
						>
							{tab.label}
						</button>
					))}
				</div>
				<p className="schedule-toolbar__period" id="schedule-range-label" aria-live="polite">
					{periodLabel}
				</p>
				<div className="schedule-toolbar__period-nav">
					<button type="button" className="btn btn--small" id="schedule-today" onClick={onToday}>
						Сегодня
					</button>
					<button
						type="button"
						className="btn btn--small"
						aria-label="Предыдущий период"
						onClick={onPrev}
					>
						←
					</button>
					<button type="button" className="btn btn--small" aria-label="Следующий период" onClick={onNext}>
						→
					</button>
				</div>
			</div>
		</div>
	);
};

export default ScheduleToolbar;