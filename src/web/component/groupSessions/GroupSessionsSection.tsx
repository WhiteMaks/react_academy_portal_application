import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import GroupTrainingSessionSlotV1 from "../../../api/models/group/GroupTrainingSessionSlotV1";
import GroupTrainingSessionV1Response from "../../../api/models/group/GroupTrainingSessionV1Response";
import {toApiFailure} from "../../../api/ApiError";
import {AdminNavSvgIcon} from "../app_shell/adminNavIcons";
import {formatGroupCoachesNames} from "../../util/groupDisplay";
import {formatScheduleTimeRange, formatScheduleTimeToken} from "../../util/groupScheduleDisplay";
import {
	defaultGroupSessionsPeriod,
	formatGroupSessionDateCell,
	groupTrainingSessionRowKey,
	sessionSlotStatusClassName,
	sessionSlotStatusLabel
} from "../../util/groupTrainingSessions";
import TrainingSessionCancelConfirmModal from "./TrainingSessionCancelConfirmModal";
import TrainingSessionRestoreConfirmModal, {API_ERROR_BANNER} from "./TrainingSessionRestoreConfirmModal";

export type GroupSessionsSectionProps = {
	groupId: string;
	onUnauthorized: () => void;
};

const LOAD_ERROR = "Не удалось загрузить список занятий. Проверьте подключение и попробуйте снова.";

const sessionToSlot = (session: GroupTrainingSessionV1Response): GroupTrainingSessionSlotV1 => ({
	rule_id: session.rule_id,
	occurrence_date: session.occurrence_date,
	start_time: session.start_time
});

const GroupSessionsSection: FC<GroupSessionsSectionProps> = ({groupId, onUnauthorized}) => {
	const service = useMemo(() => AcademyPortalService.getInstance(), []);
	const period = useMemo(() => defaultGroupSessionsPeriod(), []);

	const [sessions, setSessions] = useState<GroupTrainingSessionV1Response[]>([]);
	const [loading, setLoading] = useState(true);
	const [errorKind, setErrorKind] = useState<string | undefined>();
	const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

	const [cancelOpen, setCancelOpen] = useState(false);
	const [restoreOpen, setRestoreOpen] = useState(false);
	const [mutateSubmitting, setMutateSubmitting] = useState(false);
	const [mutateBanner, setMutateBanner] = useState<string | null>(null);
	const [cancelReason, setCancelReason] = useState("");

	const loadSessions = useCallback(async () => {
		setLoading(true);
		setErrorKind(undefined);
		try {
			const response = await service.getGroupTrainingSessionsV1(groupId, period);
			setSessions(response.sessions);
			setSelectedKeys(new Set());
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setSessions([]);
			setErrorKind(failure.kind);
		} finally {
			setLoading(false);
		}
	}, [groupId, onUnauthorized, period, service]);

	useEffect(() => {
		void loadSessions();
	}, [loadSessions]);

	const selectedSessions = useMemo(
		() => sessions.filter(session => selectedKeys.has(groupTrainingSessionRowKey(session))),
		[sessions, selectedKeys]
	);

	const selectableSessions = sessions;

	const allSelected =
		selectableSessions.length > 0 &&
		selectableSessions.every(session => selectedKeys.has(groupTrainingSessionRowKey(session)));

	const toggleAll = () => {
		if (allSelected) {
			setSelectedKeys(new Set());
			return;
		}
		setSelectedKeys(new Set(selectableSessions.map(groupTrainingSessionRowKey)));
	};

	const toggleRow = (session: GroupTrainingSessionV1Response) => {
		const key = groupTrainingSessionRowKey(session);
		setSelectedKeys(prev => {
			const next = new Set(prev);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});
	};

	const cancelSlotsEligible = selectedSessions.every(session => session.status === "scheduled");
	const restoreSlotsEligible = selectedSessions.every(session => session.status === "cancelled");

	const openCancel = () => {
		if (selectedSessions.length === 0 || !cancelSlotsEligible) return;
		setCancelReason("");
		setMutateBanner(null);
		setCancelOpen(true);
	};

	const openRestore = () => {
		if (selectedSessions.length === 0 || !restoreSlotsEligible) return;
		setMutateBanner(null);
		setRestoreOpen(true);
	};

	const slotsPayload = (): GroupTrainingSessionSlotV1[] =>
		selectedSessions.map(sessionToSlot);

	const runCancel = async () => {
		setMutateSubmitting(true);
		setMutateBanner(null);
		try {
			const trimmed = cancelReason.trim();
			await service.cancelGroupTrainingSessionsV1(groupId, {
				slots: slotsPayload(),
				...(trimmed ? {reason: trimmed} : {})
			});
			setCancelOpen(false);
			setCancelReason("");
			await loadSessions();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setMutateBanner(API_ERROR_BANNER);
		} finally {
			setMutateSubmitting(false);
		}
	};

	const runRestore = async () => {
		setMutateSubmitting(true);
		setMutateBanner(null);
		try {
			await service.restoreGroupTrainingSessionsV1(groupId, {slots: slotsPayload()});
			setRestoreOpen(false);
			await loadSessions();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setMutateBanner(API_ERROR_BANNER);
		} finally {
			setMutateSubmitting(false);
		}
	};

	const cancelIntro = useMemo(() => {
		const count = selectedSessions.length;
		if (count >= 3) {
			return (
				<>
					Будет отменено занятий: <strong>{count}</strong>. Отметки посещаемости по затронутым слотам будут
					сняты, списания — откатаны по спортсменам слота.
				</>
			);
		}
		if (count === 2) {
			return (
				<>
					Будет отменено занятий: <strong>2</strong>. По этим слотам нельзя будет проставлять посещаемость;
					в календаре они останутся с пометкой «Отменено».
				</>
			);
		}
		if (count === 1) {
			return (
				<>
					Будет отменено занятий: <strong>1</strong>. По этим слотам нельзя будет проставлять посещаемость.
				</>
			);
		}
		return null;
	}, [selectedSessions.length]);

	const restoreIntro = (
		<>
			Будет восстановлено занятий: <strong>{selectedSessions.length}</strong>. Слоты снова появятся в сводке
			посещаемости и в расписании как обычные.
		</>
	);

	const isEmpty = !loading && !errorKind && sessions.length === 0;
	const showTable = !isEmpty;

	return (
		<section className="groups-detail__section" id="sessions-section" aria-labelledby="sessions-section-title">
			<div className="groups-detail__section-head">
				<div>
					<h2 id="sessions-section-title">Занятия</h2>
					<p className="groups-detail__section-sub" id="sessions-period-sub">
						Ближайшие 4 недели от сегодня (клуб)
					</p>
				</div>
			</div>

			{errorKind ? (
				<p className="academy-alert academy-alert--error groups-detail__page-message" role="alert">
					{LOAD_ERROR}{" "}
					<button type="button" className="btn btn--link" onClick={() => void loadSessions()}>
						Повторить
					</button>
				</p>
			) : null}

			{showTable ? (
				<>
					<div
						className="groups-detail__sessions-toolbar data-table-toolbar"
						role="toolbar"
						aria-label="Действия с выбранными слотами"
					>
						<p className="groups-detail__sessions-selection" id="sessions-selection-hint">
							Выбрано: {selectedSessions.length}
						</p>
						<div className="groups-detail__sessions-actions">
							<button
								type="button"
								className="btn btn--small"
								aria-haspopup="dialog"
								disabled={selectedSessions.length === 0 || !cancelSlotsEligible || mutateSubmitting}
								onClick={openCancel}
							>
								Отменить тренировку
							</button>
							<button
								type="button"
								className="btn btn--small"
								aria-haspopup="dialog"
								disabled={selectedSessions.length === 0 || !restoreSlotsEligible || mutateSubmitting}
								onClick={openRestore}
							>
								Восстановить
							</button>
						</div>
					</div>

					<div
						className="data-table-wrap data-table-wrap--stacked"
						id="sessions-table-wrap"
						aria-busy={loading || undefined}
					>
						<table
							className="data-table groups-detail__section-table groups-detail__sessions-table"
							id="sessions-table"
						>
							<thead>
								<tr>
									<th scope="col" className="groups-detail__sessions-check-col">
										<label className="groups-detail__sessions-check groups-detail__sessions-check--head">
											<input
												type="checkbox"
												id="sessions-select-all"
												checked={allSelected}
												disabled={loading || selectableSessions.length === 0}
												aria-label="Выбрать все слоты в списке"
												onChange={toggleAll}
											/>
											<span className="visually-hidden">Выбрать все</span>
										</label>
									</th>
									<th scope="col">Дата</th>
									<th scope="col">Время</th>
									<th scope="col">Зал</th>
									<th scope="col">Тренер</th>
									<th scope="col">Статус</th>
								</tr>
							</thead>
							<tbody id="sessions-tbody">
								{sessions.map(session => {
									const key = groupTrainingSessionRowKey(session);
									const timeLabel = formatScheduleTimeRange(session.start_time, session.end_time);
									const startToken = formatScheduleTimeToken(session.start_time);
									const coachNames = formatGroupCoachesNames(session.coaches);
									const statusLabel = sessionSlotStatusLabel(session.status);
									const checked = selectedKeys.has(key);
									const rowClass = [
										"groups-detail__sessions-row",
										session.status === "cancelled" ? "groups-detail__sessions-row--cancelled" : ""
									]
										.filter(Boolean)
										.join(" ");

									return (
										<tr key={key} className={rowClass} data-session-status={session.status}>
											<td className="groups-detail__sessions-check-col" data-label="Выбор">
												<label className="groups-detail__sessions-check">
													<input
														type="checkbox"
														name="session_slot"
														value={`${session.occurrence_date}T${startToken}`}
														checked={checked}
														disabled={loading}
														aria-label={`${formatGroupSessionDateCell(session.occurrence_date)}, ${timeLabel}, ${statusLabel.toLowerCase()}`}
														onChange={() => toggleRow(session)}
													/>
												</label>
											</td>
											<td className="groups-detail__sessions-date" data-label="Дата">
												<time dateTime={session.occurrence_date}>
													{formatGroupSessionDateCell(session.occurrence_date)}
												</time>
											</td>
											<td className="groups-detail__sessions-time" data-label="Время">
												{timeLabel}
											</td>
											<td data-label="Зал">{session.hall.name}</td>
											<td data-label="Тренер">{coachNames}</td>
											<td data-label="Статус">
												<span className={sessionSlotStatusClassName(session.status)}>
													{statusLabel}
												</span>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</>
			) : null}

			{isEmpty ? (
				<div className="groups-detail__empty" id="sessions-empty">
					<span className="groups-detail__empty-icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="schedule"/>
					</span>
					<p>Нет занятий в выбранном периоде</p>
				</div>
			) : null}

			<TrainingSessionCancelConfirmModal
				open={cancelOpen}
				intro={cancelIntro}
				submitting={mutateSubmitting}
				bannerError={mutateBanner}
				reason={cancelReason}
				onReasonChange={setCancelReason}
				onClose={() => {
					if (!mutateSubmitting) {
						setCancelOpen(false);
						setMutateBanner(null);
					}
				}}
				onSubmit={() => void runCancel()}
			/>

			<TrainingSessionRestoreConfirmModal
				open={restoreOpen}
				intro={restoreIntro}
				submitting={mutateSubmitting}
				bannerError={mutateBanner}
				onClose={() => {
					if (!mutateSubmitting) {
						setRestoreOpen(false);
						setMutateBanner(null);
					}
				}}
				onSubmit={() => void runRestore()}
			/>
		</section>
	);
};

export default GroupSessionsSection;