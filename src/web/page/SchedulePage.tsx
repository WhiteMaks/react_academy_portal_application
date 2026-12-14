import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import AcademyPortalService from "../../api/AcademyPortalService";
import GroupScheduleRuleV1Response from "../../api/models/group/GroupScheduleRuleV1Response";
import PostGroupScheduleRuleV1Request from "../../api/models/group/PostGroupScheduleRuleV1Request";
import ScheduleEventV1Response from "../../api/models/schedule/ScheduleEventV1Response";
import {toApiFailure} from "../../api/ApiError";
import {
	createGroupScheduleRule,
	deleteGroupScheduleRule,
	updateGroupScheduleRule
} from "../../data/state/group/GroupReducer";
import {useGlobalDispatch, useGlobalSelector} from "../../data/state/store";
import {logoutUser} from "../../data/state/user/UserTokenReducer";
import GroupScheduleRuleModal from "../component/group/GroupScheduleRuleModal";
import {ScheduleRuleFieldErrors} from "../component/group/scheduleRuleFormTypes";
import ScheduleDayView from "../component/schedule/ScheduleDayView";
import ScheduleEventActions from "../component/schedule/ScheduleEventActions";
import ScheduleMonthView from "../component/schedule/ScheduleMonthView";
import ScheduleRuleDeleteConfirmModal from "../component/schedule/ScheduleRuleDeleteConfirmModal";
import ScheduleToolbar from "../component/schedule/ScheduleToolbar";
import ScheduleWeekView from "../component/schedule/ScheduleWeekView";
import ScheduleYearView from "../component/schedule/ScheduleYearView";
import {useScheduleEventsQuery} from "../component/schedule/useScheduleEventsQuery";
import {useScheduleFilterOptions} from "../component/schedule/useScheduleFilterOptions";
import {useScheduleUrlState} from "../component/schedule/useScheduleUrlState";
import {formatScheduleRuleWhen, formatScheduleTimeRange} from "../util/groupScheduleDisplay";
import {formatDateRu} from "../util/athleteDisplay";
import {scheduleEventToSlot} from "../util/groupTrainingSessions";
import TrainingSessionCancelConfirmModal from "../component/groupSessions/TrainingSessionCancelConfirmModal";
import TrainingSessionRestoreConfirmModal, {
	API_ERROR_BANNER
} from "../component/groupSessions/TrainingSessionRestoreConfirmModal";

const SCHEDULE_LOAD_ERROR = "Не удалось загрузить расписание. Проверьте подключение и попробуйте снова.";
const SCHEDULE_SAVE_ERROR = "Не удалось сохранить правило. Проверьте сеть и попробуйте снова.";
const EMPTY_COPY = "Нет тренировок в выбранном периоде";
const FORBIDDEN_COPY = "Доступ только для администратора клуба.";

const SchedulePage: FC = () => {
	const dispatch = useGlobalDispatch();
	const {createRuleLoading, updateRuleLoading, deleteRuleLoading} = useGlobalSelector(state => state.groupReducer);

	const {state, setView, goToday, shiftPeriod, setFilters, openMonth} = useScheduleUrlState();
	const eventsQuery = useScheduleEventsQuery({
		from: state.range.from,
		to: state.range.to,
		branchId: state.filters.branchId,
		hallId: state.filters.hallId,
		coachId: state.filters.coachId,
		showInactive: state.filters.showInactive
	});

	const filterOptions = useScheduleFilterOptions(state.filters.showInactive);
	const {branches, halls, coaches, groupOptions, inactiveGroupIds, loading: dictionariesLoading} =
		filterOptions;

	const [selectedEvent, setSelectedEvent] = useState<ScheduleEventV1Response | null>(null);

	const [createOpen, setCreateOpen] = useState(false);
	const [createGroupId, setCreateGroupId] = useState("");
	const [createGroupError, setCreateGroupError] = useState<string | undefined>();

	const [editOpen, setEditOpen] = useState(false);
	const [editRule, setEditRule] = useState<GroupScheduleRuleV1Response | undefined>();
	const [editGroupName, setEditGroupName] = useState("");

	const [deleteOpen, setDeleteOpen] = useState(false);
	const [deleteRule, setDeleteRule] = useState<GroupScheduleRuleV1Response | undefined>();
	const [deleteIntro, setDeleteIntro] = useState("");

	const [ruleBanner, setRuleBanner] = useState<string | null>(null);
	const [ruleFieldErrors, setRuleFieldErrors] = useState<ScheduleRuleFieldErrors | undefined>();

	const [occurrenceCancelOpen, setOccurrenceCancelOpen] = useState(false);
	const [occurrenceRestoreOpen, setOccurrenceRestoreOpen] = useState(false);
	const [occurrenceMutateSubmitting, setOccurrenceMutateSubmitting] = useState(false);
	const [occurrenceMutateBanner, setOccurrenceMutateBanner] = useState<string | null>(null);
	const [occurrenceCancelReason, setOccurrenceCancelReason] = useState("");

	const service = useMemo(() => AcademyPortalService.getInstance(), []);

	useEffect(() => {
		if (eventsQuery.errorKind === "unauthorized") {
			void dispatch(logoutUser());
		}
	}, [dispatch, eventsQuery.errorKind]);

	const showEmpty =
		!eventsQuery.loading && !eventsQuery.errorKind && eventsQuery.events.length === 0;

	const openCreateModal = () => {
		setCreateGroupId("");
		setCreateGroupError(undefined);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		setCreateOpen(true);
		setSelectedEvent(null);
	};

	const loadRuleForEvent = useCallback(
		async (event: ScheduleEventV1Response): Promise<GroupScheduleRuleV1Response | null> => {
			try {
				const response = await service.getGroupScheduleRulesV1(String(event.group_id));
				return response.rules.find(rule => rule.id === event.rule_id) ?? null;
			} catch {
				return null;
			}
		},
		[service]
	);

	const handleEditFromEvent = async () => {
		if (!selectedEvent) return;
		const rule = await loadRuleForEvent(selectedEvent);
		if (!rule) {
			setRuleBanner("Не удалось загрузить правило для редактирования.");
			return;
		}
		setEditRule(rule);
		setEditGroupName(selectedEvent.group_name);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		setEditOpen(true);
	};

	const handleDeleteFromEvent = async () => {
		if (!selectedEvent) return;
		const rule = await loadRuleForEvent(selectedEvent);
		if (!rule) {
			setRuleBanner("Не удалось загрузить правило для удаления.");
			return;
		}
		const summary = `Правило «${selectedEvent.group_name} · ${formatScheduleRuleWhen(rule)} ${formatScheduleTimeRange(rule.start_time, rule.end_time)}» будет удалено. События в календаре по этому правилу больше не появятся.`;
		setDeleteRule(rule);
		setDeleteIntro(summary);
		setDeleteOpen(true);
	};

	const closeRuleModals = () => {
		if (createRuleLoading || updateRuleLoading || deleteRuleLoading) return;
		setCreateOpen(false);
		setEditOpen(false);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
	};

	const handleCreateSubmit = async (body: PostGroupScheduleRuleV1Request) => {
		if (!createGroupId) {
			setCreateGroupError("Выберите группу");
			return;
		}
		setCreateGroupError(undefined);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		try {
			await dispatch(createGroupScheduleRule({groupId: createGroupId, body})).unwrap();
			setCreateOpen(false);
			eventsQuery.refetch();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "request") {
				const msg = failure.message?.toLowerCase() ?? "";
				if (msg.includes("end") && msg.includes("start")) {
					setRuleFieldErrors({end_time: "Время окончания должно быть позже времени начала"});
					return;
				}
				setRuleBanner("Проверьте поля правила расписания.");
				return;
			}
			setRuleBanner(SCHEDULE_SAVE_ERROR);
		}
	};

	const handleEditSubmit = async (body: PostGroupScheduleRuleV1Request) => {
		if (!selectedEvent || !editRule) return;
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		try {
			await dispatch(
				updateGroupScheduleRule({
					groupId: String(selectedEvent.group_id),
					ruleId: String(editRule.id),
					body
				})
			).unwrap();
			setEditOpen(false);
			setSelectedEvent(null);
			eventsQuery.refetch();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "request") {
				const msg = failure.message?.toLowerCase() ?? "";
				if (msg.includes("end") && msg.includes("start")) {
					setRuleFieldErrors({end_time: "Время окончания должно быть позже времени начала"});
					return;
				}
				setRuleBanner("Проверьте поля правила расписания.");
				return;
			}
			setRuleBanner(SCHEDULE_SAVE_ERROR);
		}
	};

	const runOccurrenceCancel = async () => {
		if (!selectedEvent) return;
		setOccurrenceMutateSubmitting(true);
		setOccurrenceMutateBanner(null);
		try {
			const trimmed = occurrenceCancelReason.trim();
			await service.cancelGroupTrainingSessionsV1(String(selectedEvent.group_id), {
				slots: [scheduleEventToSlot(selectedEvent)],
				...(trimmed ? {reason: trimmed} : {})
			});
			setOccurrenceCancelOpen(false);
			setOccurrenceCancelReason("");
			eventsQuery.refetch();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			setOccurrenceMutateBanner(API_ERROR_BANNER);
		} finally {
			setOccurrenceMutateSubmitting(false);
		}
	};

	const runOccurrenceRestore = async () => {
		if (!selectedEvent) return;
		setOccurrenceMutateSubmitting(true);
		setOccurrenceMutateBanner(null);
		try {
			await service.restoreGroupTrainingSessionsV1(String(selectedEvent.group_id), {
				slots: [scheduleEventToSlot(selectedEvent)]
			});
			setOccurrenceRestoreOpen(false);
			eventsQuery.refetch();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			setOccurrenceMutateBanner(API_ERROR_BANNER);
		} finally {
			setOccurrenceMutateSubmitting(false);
		}
	};

	const scheduleCancelIntro =
		selectedEvent !== null ? (
			<>
				Будет отменено занятий: <strong>1</strong> · {selectedEvent.group_name},{" "}
				{formatDateRu(selectedEvent.occurrence_date)}{" "}
				{formatScheduleTimeRange(selectedEvent.start_time, selectedEvent.end_time)}.
			</>
		) : null;

	const scheduleRestoreIntro =
		selectedEvent !== null ? (
			<>
				Слот снова будет доступен для посещаемости · {selectedEvent.group_name},{" "}
				{formatDateRu(selectedEvent.occurrence_date)}{" "}
				{formatScheduleTimeRange(selectedEvent.start_time, selectedEvent.end_time)}.
			</>
		) : null;

	const handleDeleteConfirm = async () => {
		if (!selectedEvent || !deleteRule) return;
		try {
			await dispatch(
				deleteGroupScheduleRule({
					groupId: String(selectedEvent.group_id),
					ruleId: String(deleteRule.id)
				})
			).unwrap();
			setDeleteOpen(false);
			setSelectedEvent(null);
			eventsQuery.refetch();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
			}
		}
	};

	const viewProps = {
		events: eventsQuery.events,
		inactiveGroupIds,
		selectedEvent,
		onSelectEvent: (event: ScheduleEventV1Response) => setSelectedEvent(event)
	};

	return (
		<div id="schedule-root">
			<header className="page-head">
				<div>
					<h1>Расписание</h1>
					<p className="page-head__sub">
						Календарь тренировок групп по филиалам, залам и тренерам</p>
				</div>
				<div className="page-head__actions">
					<button
						type="button"
						className="btn btn--gold"
						aria-haspopup="dialog"
						onClick={openCreateModal}
					>
						＋ Добавить правило
					</button>
				</div>
			</header>

			<ScheduleToolbar
				view={state.view}
				rangeFrom={state.range.from}
				rangeTo={state.range.to}
				filters={state.filters}
				branches={branches}
				halls={halls}
				coaches={coaches}
				dictionariesLoading={dictionariesLoading}
				onViewChange={setView}
				onFiltersChange={setFilters}
				onToday={goToday}
				onPrev={() => shiftPeriod(-1)}
				onNext={() => shiftPeriod(1)}
			/>

			<ScheduleEventActions
				event={selectedEvent}
				onCancelOccurrence={() => {
					setOccurrenceCancelReason("");
					setOccurrenceMutateBanner(null);
					setOccurrenceCancelOpen(true);
				}}
				onRestoreOccurrence={() => {
					setOccurrenceMutateBanner(null);
					setOccurrenceRestoreOpen(true);
				}}
				onEdit={() => void handleEditFromEvent()}
				onDelete={() => void handleDeleteFromEvent()}
				onClose={() => setSelectedEvent(null)}
			/>

			{eventsQuery.errorKind === "forbidden" ? (
				<p className="academy-alert academy-alert--error schedule-error-banner" role="alert">
					{FORBIDDEN_COPY}
				</p>
			) : null}

			{eventsQuery.errorKind && eventsQuery.errorKind !== "forbidden" ? (
				<p className="academy-alert academy-alert--error schedule-error-banner" role="alert">
					{SCHEDULE_LOAD_ERROR}{" "}
					<button type="button" className="btn btn--link" onClick={() => eventsQuery.refetch()}>
						Повторить
					</button>
				</p>
			) : null}

			{eventsQuery.loading && eventsQuery.events.length === 0 ? (
				<div className="schedule-skeleton" aria-busy="true" aria-label="Загрузка расписания">
					<span className="schedule-skeleton__bar"/>
					<span className="schedule-skeleton__bar"/>
					<span className="schedule-skeleton__bar schedule-skeleton__bar--tall"/>
				</div>
			) : null}

			{!eventsQuery.loading && !eventsQuery.errorKind ? (
				showEmpty ? (
					<div className="schedule-panel">
						<p className="schedule-empty">{EMPTY_COPY}</p>
					</div>
				) : (
					<>
						{state.view === "day" ? (
							<ScheduleDayView anchorDate={state.anchorDate} {...viewProps} />
						) : null}
						{state.view === "week" ? (
							<ScheduleWeekView anchorDate={state.anchorDate} {...viewProps} />
						) : null}
						{state.view === "month" ? (
							<ScheduleMonthView anchorDate={state.anchorDate} {...viewProps} />
						) : null}
						{state.view === "year" ? (
							<ScheduleYearView
								anchorDate={state.anchorDate}
								events={eventsQuery.events}
								onOpenMonth={openMonth}
							/>
						) : null}
					</>
				)
			) : null}

			<GroupScheduleRuleModal
				open={createOpen}
				mode="create"
				submitting={createRuleLoading}
				bannerError={ruleBanner}
				serverFieldErrors={ruleFieldErrors}
				calendarGroupField={{
					mode: "create",
					value: createGroupId,
					options: groupOptions,
					error: createGroupError,
					onChange: value => {
						setCreateGroupId(value);
						if (value) setCreateGroupError(undefined);
					}
				}}
				onClose={closeRuleModals}
				onSubmit={body => void handleCreateSubmit(body)}
				onClearServerErrors={() => setRuleFieldErrors(undefined)}
			/>

			<GroupScheduleRuleModal
				open={editOpen}
				mode="edit"
				initialRule={editRule}
				submitting={updateRuleLoading}
				bannerError={ruleBanner}
				serverFieldErrors={ruleFieldErrors}
				calendarGroupField={
					editGroupName ? {mode: "edit", groupName: editGroupName} : undefined
				}
				onClose={closeRuleModals}
				onSubmit={body => void handleEditSubmit(body)}
				onClearServerErrors={() => setRuleFieldErrors(undefined)}
			/>

			<ScheduleRuleDeleteConfirmModal
				open={deleteOpen}
				intro={deleteIntro}
				submitting={deleteRuleLoading}
				onClose={() => {
					if (deleteRuleLoading) return;
					setDeleteOpen(false);
				}}
				onConfirm={() => void handleDeleteConfirm()}
			/>

			<TrainingSessionCancelConfirmModal
				open={occurrenceCancelOpen}
				intro={scheduleCancelIntro}
				submitting={occurrenceMutateSubmitting}
				bannerError={occurrenceMutateBanner}
				reason={occurrenceCancelReason}
				onReasonChange={setOccurrenceCancelReason}
				onClose={() => {
					if (!occurrenceMutateSubmitting) {
						setOccurrenceCancelOpen(false);
						setOccurrenceMutateBanner(null);
					}
				}}
				onSubmit={() => void runOccurrenceCancel()}
			/>

			<TrainingSessionRestoreConfirmModal
				open={occurrenceRestoreOpen}
				intro={scheduleRestoreIntro}
				submitting={occurrenceMutateSubmitting}
				bannerError={occurrenceMutateBanner}
				reasonPlaceholder=""
				onClose={() => {
					if (!occurrenceMutateSubmitting) {
						setOccurrenceRestoreOpen(false);
						setOccurrenceMutateBanner(null);
					}
				}}
				onSubmit={() => void runOccurrenceRestore()}
			/>
		</div>
	);
};

export default SchedulePage;