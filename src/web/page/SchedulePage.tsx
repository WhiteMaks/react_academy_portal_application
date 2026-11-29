import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import AcademyPortalService from "../../api/AcademyPortalService";
import BranchV1Response from "../../api/models/branch/BranchV1Response";
import CoachV1Response from "../../api/models/coach/CoachV1Response";
import HallV1Response from "../../api/models/hall/HallV1Response";
import GroupScheduleRuleV1Response from "../../api/models/group/GroupScheduleRuleV1Response";
import PostGroupScheduleRuleV1Request from "../../api/models/group/PostGroupScheduleRuleV1Request";
import ScheduleEventV1Response from "../../api/models/schedule/ScheduleEventV1Response";
import {toApiFailure} from "../../api/ApiError";
import {fetchAllActiveBranches} from "../../api/util/fetchAllActiveBranches";
import {fetchAllActiveCoaches} from "../../api/util/fetchAllActiveCoaches";
import {fetchAllActiveHalls} from "../../api/util/fetchAllActiveHalls";
import {fetchAllGroupsByStatus} from "../../api/util/fetchAllGroupsByStatus";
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
import {useScheduleUrlState} from "../component/schedule/useScheduleUrlState";
import {formatScheduleRuleWhen, formatScheduleTimeRange} from "../util/groupScheduleDisplay";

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

	const [branches, setBranches] = useState<BranchV1Response[]>([]);
	const [halls, setHalls] = useState<HallV1Response[]>([]);
	const [coaches, setCoaches] = useState<CoachV1Response[]>([]);
	const [groupOptions, setGroupOptions] = useState<{id: number; name: string}[]>([]);
	const [inactiveGroupIds, setInactiveGroupIds] = useState<Set<number>>(new Set());
	const [dictionariesLoading, setDictionariesLoading] = useState(true);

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

	const service = useMemo(() => AcademyPortalService.getInstance(), []);

	useEffect(() => {
		let cancelled = false;
		setDictionariesLoading(true);
		void Promise.all([
			fetchAllActiveBranches(service),
			fetchAllActiveHalls(service),
			fetchAllActiveCoaches(service),
			fetchAllGroupsByStatus(service, "active")
		])
			.then(([branchList, hallList, coachList, groups]) => {
				if (cancelled) return;
				setBranches(branchList);
				setHalls(hallList);
				setCoaches(coachList);
				setGroupOptions(groups.map(g => ({id: g.id, name: g.name})));
			})
			.catch(() => {
				if (!cancelled) {
					setBranches([]);
					setHalls([]);
					setCoaches([]);
					setGroupOptions([]);
				}
			})
			.finally(() => {
				if (!cancelled) setDictionariesLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [service]);

	useEffect(() => {
		if (!state.filters.showInactive) {
			setInactiveGroupIds(new Set());
			return;
		}
		let cancelled = false;
		void fetchAllGroupsByStatus(service, "inactive")
			.then(groups => {
				if (cancelled) return;
				setInactiveGroupIds(new Set(groups.map(g => g.id)));
			})
			.catch(() => {
				if (!cancelled) setInactiveGroupIds(new Set());
			});
		return () => {
			cancelled = true;
		};
	}, [service, state.filters.showInactive]);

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
					<p className="page-head__eyebrow">Занятия</p>
					<h1>Расписание</h1>
					<p className="page-head__sub">
						Календарь тренировок групп по филиалам, залам и тренерам.
					</p>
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
		</div>
	);
};

export default SchedulePage;