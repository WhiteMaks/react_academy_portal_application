import React, {FC} from "react";
import {AdminNavSvgIcon} from "../app_shell/adminNavIcons";
import GroupScheduleRuleV1Response from "../../../api/models/group/GroupScheduleRuleV1Response";
import {
	formatScheduleRuleNote,
	formatScheduleRuleUntil,
	formatScheduleRuleWhen,
	formatScheduleTimeRange,
	scheduleRecurrenceLabel
} from "../../util/groupScheduleDisplay";

export type GroupScheduleSectionProps = {
	rules: GroupScheduleRuleV1Response[];
	loading: boolean;
	deleteLoading: boolean;
	errorKind?: string;
	onAdd: () => void;
	onEdit: (rule: GroupScheduleRuleV1Response) => void;
	onDelete: (rule: GroupScheduleRuleV1Response) => void;
};

const SCHEDULE_LOAD_ERROR =
	"Не удалось загрузить расписание. Проверьте подключение и попробуйте снова.";

const GroupScheduleSection: FC<GroupScheduleSectionProps> = ({
	rules,
	loading,
	deleteLoading,
	errorKind,
	onAdd,
	onEdit,
	onDelete
}) => {
	const isEmpty = !loading && !errorKind && rules.length === 0;

	return (
		<section className="groups-detail__section" id="schedule-section" aria-labelledby="schedule-section-title">
			<div className="groups-detail__section-head">
				<div>
					<h2 id="schedule-section-title">Расписание</h2>
					<p className="groups-detail__section-sub">
						Правила повторения занятий. Краткая сводка в списке групп: «Пн, Ср, Пт · 17:00».
					</p>
				</div>
				<button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={onAdd}>
					＋ Добавить правило
				</button>
			</div>

			{errorKind ? (
				<p className="academy-alert academy-alert--error groups-detail__page-message" role="alert">
					{errorKind === "forbidden"
						? "Доступ только для администратора клуба."
						: SCHEDULE_LOAD_ERROR}
				</p>
			) : null}

			{!isEmpty && !errorKind ? (
				<div
					className={[
						"data-table-wrap",
						"data-table-wrap--stacked",
						loading ? "data-table-wrap--loading" : ""
					].filter(Boolean).join(" ")}
					id="schedule-table-wrap"
				>
					{loading ? (
						<div className="data-table__loading" role="status" aria-live="polite">
							<div className="data-table__spinner" aria-hidden="true"/>
							<p className="data-table__loading-text">Загрузка расписания…</p>
						</div>
					) : null}
					<table
						className="data-table groups-detail__section-table groups-detail__schedule-table"
						id="schedule-table"
					>
						<thead>
							<tr>
								<th scope="col">Повтор</th>
								<th scope="col">Когда</th>
								<th scope="col">Время</th>
								<th scope="col">По дату</th>
								<th scope="col">Примечание</th>
								<th scope="col">
									<span className="visually-hidden">Действия</span>
								</th>
							</tr>
						</thead>
						<tbody id="schedule-tbody">
							{rules.map(rule => (
								<tr key={rule.id}>
									<td className="groups-detail__schedule-recurrence" data-label="Повтор">
										{scheduleRecurrenceLabel(rule.recurrence)}
									</td>
									<td className="groups-detail__schedule-when" data-label="Когда">
										{formatScheduleRuleWhen(rule)}
									</td>
									<td className="groups-detail__schedule-time" data-label="Время">
										{formatScheduleTimeRange(rule.start_time, rule.end_time)}
									</td>
									<td data-label="По дату">{formatScheduleRuleUntil(rule)}</td>
									<td className="data-table__note" data-label="Примечание">
										{formatScheduleRuleNote(rule.note)}
									</td>
									<td data-label="Действия" className="groups-detail__row-actions">
										<button type="button" className="btn btn--link" onClick={() => onEdit(rule)}>
											Изменить
										</button>
										<button
											type="button"
											className="btn btn--link groups-detail__action-remove"
											disabled={deleteLoading}
											onClick={() => onDelete(rule)}
										>
											Удалить
										</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			) : null}

			{isEmpty ? (
				<div className="groups-detail__empty" id="schedule-empty">
					<span className="groups-detail__empty-icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="schedule"/>
					</span>
					<p>Расписание пока не задано. Добавьте первое правило повторения.</p>
					<button type="button" className="btn btn--gold" onClick={onAdd}>
						＋ Добавить правило
					</button>
				</div>
			) : null}
		</section>
	);
};

export default GroupScheduleSection;