import React, {FC} from "react";
import GroupMemberV1Response from "../../../api/models/group/GroupMemberV1Response";
import {activityStatusLabel, formatAthletePhoneDisplay} from "../../util/athleteDisplay";
import {AdminNavSvgIcon} from "../app_shell/adminNavIcons";
import {formatGroupMemberName, formatMembersCount} from "../../util/groupDisplay";

export type GroupMembersSectionProps = {
	members: GroupMemberV1Response[];
	occupied: number;
	loading: boolean;
	errorKind?: string;
	onAdd: () => void;
	onRemove: (member: GroupMemberV1Response) => void;
};

const MEMBERS_LOAD_ERROR =
	"Не удалось загрузить состав. Проверьте подключение и попробуйте снова.";

const GroupMembersSection: FC<GroupMembersSectionProps> = ({
	members,
	occupied,
	loading,
	errorKind,
	onAdd,
	onRemove
}) => {
	const isEmpty = !loading && !errorKind && members.length === 0;

	return (
		<section className="groups-detail__section" id="members-section" aria-labelledby="members-section-title">
			<div className="groups-detail__section-head">
				<div>
					<h2 id="members-section-title">Состав</h2>
					<p className="groups-detail__section-sub">Спортсмены, записанные в группу</p>
				</div>
				<button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={onAdd}>
					＋ Добавить спортсмена
				</button>
			</div>

			{errorKind ? (
				<p className="academy-alert academy-alert--error groups-detail__page-message" role="alert">
					{errorKind === "forbidden"
						? "Доступ только для администратора клуба."
						: MEMBERS_LOAD_ERROR}
				</p>
			) : null}

			{!loading && !errorKind && occupied > 0 ? (
				<p className="groups-detail__section-capacity" id="members-capacity-line">
					<b>{formatMembersCount(occupied)}</b>
				</p>
			) : null}

			{!isEmpty && !errorKind ? (
				<div
					className={[
						"data-table-wrap",
						"data-table-wrap--stacked",
						loading ? "data-table-wrap--loading" : ""
					].filter(Boolean).join(" ")}
					id="members-table-wrap"
				>
					{loading ? (
						<div className="data-table__loading" role="status" aria-live="polite">
							<div className="data-table__spinner" aria-hidden="true"/>
							<p className="data-table__loading-text">Загрузка состава…</p>
						</div>
					) : null}
					<table
						className="data-table groups-detail__section-table groups-detail__members-table"
						id="members-table"
					>
						<thead>
							<tr>
								<th scope="col">Спортсмен</th>
								<th scope="col">Телефон</th>
								<th scope="col">Статус</th>
								<th scope="col">
									<span className="visually-hidden">Действия</span>
								</th>
							</tr>
						</thead>
						<tbody id="members-tbody">
							{members.map(member => {
								const name = formatGroupMemberName(
									member.first_name,
									member.last_name,
									member.patronymic
								);
								const status = activityStatusLabel(member.activity_status);
								return (
									<tr key={member.athlete_id}>
										<td className="data-table__cell-primary" data-label="Спортсмен">
											<span className="data-table__person-line">{name}</span>
										</td>
										<td data-label="Телефон">{formatAthletePhoneDisplay(member.phone)}</td>
										<td data-label="Статус">
											<span
												className={`data-table__status data-table__status--${
													status.active ? "active" : "inactive"
												}`}
											>
												{status.text}
											</span>
										</td>
										<td data-label="Действия" className="groups-detail__row-actions">
											<button
												type="button"
												className="btn btn--link groups-detail__action-remove"
												onClick={() => onRemove(member)}
											>
												Убрать
											</button>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			) : null}

			{isEmpty ? (
				<div className="groups-detail__empty" id="members-empty">
					<span className="groups-detail__empty-icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="athletes"/>
					</span>
					<p>В этой группе пока нет спортсменов</p>
					<button type="button" className="btn btn--gold" onClick={onAdd}>
						＋ Добавить спортсмена
					</button>
				</div>
			) : null}
		</section>
	);
};

export default GroupMembersSection;