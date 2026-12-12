import React, {FC, FormEvent, useEffect, useMemo, useRef, useState} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";
import AcademyPortalService from "../../api/AcademyPortalService";
import CoachV1Response from "../../api/models/coach/CoachV1Response";
import PutGroupV1Request from "../../api/models/group/PutGroupV1Request";
import {toApiFailure} from "../../api/ApiError";
import {fetchAllActiveCoaches} from "../../api/util/fetchAllActiveCoaches";
import {fetchAllActiveSpecializations} from "../../api/util/fetchAllActiveSpecializations";
import {mergeCurrentSpecializationOption} from "../../api/util/mergeCurrentSpecializationOption";
import SpecializationV1Response from "../../api/models/specialization/SpecializationV1Response";
import GroupMemberV1Response from "../../api/models/group/GroupMemberV1Response";
import GroupScheduleRuleV1Response from "../../api/models/group/GroupScheduleRuleV1Response";
import PostGroupScheduleRuleV1Request from "../../api/models/group/PostGroupScheduleRuleV1Request";
import {
	addGroupMember,
	createGroupScheduleRule,
	deleteGroupScheduleRule,
	fetchGroupDetail,
	fetchGroupMembers,
	fetchGroupScheduleRules,
	groupActions,
	putGroupV1,
	removeGroupMember,
	updateGroupScheduleRule
} from "../../data/state/group/GroupReducer";
import {useGlobalDispatch, useGlobalSelector} from "../../data/state/store";
import {logoutUser} from "../../data/state/user/UserTokenReducer";
import DesignForm from "../component/common/design_form/DesignForm";
import {focusFirstFieldByName} from "../component/common/design_form/formContract";
import GroupFormFields from "../component/group/GroupFormFields";
import {groupResponseToFormValues, isGroupFormDirty} from "../component/group/groupFormFromResponse";
import {
	GROUP_FIELD_FOCUS_ORDER,
	GroupCoachRowErrors,
	GroupFormField,
	GroupFormFieldErrors,
	GroupFormValues,
	EMPTY_GROUP_FORM
} from "../component/group/groupFormTypes";
import {
	clearGroupFieldErrorsOnChange,
	focusFirstGroupFormError,
	updateGroupCoachIds,
	updateGroupFormValue
} from "../component/group/groupFormFieldUtils";
import {groupFormToPutBody, validateGroupDetailForm} from "../component/group/groupFormValidate";
import {useShellChrome} from "../component/app_shell/ShellChromeContext";
import GroupMemberAddModal from "../component/group/GroupMemberAddModal";
import GroupMemberRemoveConfirmModal from "../component/group/GroupMemberRemoveConfirmModal";
import GroupMembersSection from "../component/group/GroupMembersSection";
import GroupScheduleRuleModal from "../component/group/GroupScheduleRuleModal";
import GroupScheduleSection from "../component/group/GroupScheduleSection";
import {ScheduleRuleFieldErrors} from "../component/group/scheduleRuleFormTypes";
import {formatGroupDetailSubline, formatGroupMemberName, groupActivityStatusLabel} from "../util/groupDisplay";
import GroupPricingSection from "../component/payments/GroupPricingSection";

const DETAIL_VALIDATION_BANNER = "Исправьте ошибки в форме";
const GROUP_NAME_CONFLICT_BANNER = "Группа с таким названием уже есть";
const GROUP_NAME_CONFLICT_FIELD = "Группа с таким названием уже существует";
const NETWORK_SAVE_BANNER = "Не удалось сохранить. Проверьте сеть и повторите попытку.";
const DETAIL_LOAD_ERROR = "Не удалось загрузить карточку. Проверьте подключение и попробуйте снова.";
const SAVE_SUCCESS = "Изменения сохранены.";
const STATUS_INACTIVE_SUCCESS = "Статус обновлён. Группа отмечена как неактивная.";
const STATUS_ACTIVE_SUCCESS = "Статус обновлён. Группа снова в активных.";
const HALL_INACTIVE_BANNER = "Нельзя активировать группу, пока зал неактивен.";
const MEMBER_DUPLICATE_BANNER = "Этот спортсмен уже в группе";
const MEMBER_DUPLICATE_FIELD = "Спортсмен уже состоит в этой группе";
const MEMBER_ARCHIVED_BANNER = "Нельзя добавить архивного спортсмена в группу.";
const SCHEDULE_SAVE_ERROR = "Не удалось сохранить правило. Проверьте сеть и попробуйте снова.";

type SubmitMode = "save" | "status" | null;

const embedCoachToOption = (coach: {
	id: number;
	first_name: string;
	last_name: string;
	patronymic?: string | null;
	activity_status: string;
}): CoachV1Response => ({
	id: coach.id,
	first_name: coach.first_name,
	last_name: coach.last_name,
	patronymic: coach.patronymic,
	birth_date: "2000-01-01",
	phone: "+70000000000",
	specialization_ids: [],
	specializations: [],
	activity_status: coach.activity_status,
	created_at: "",
	updated_at: ""
});

const GroupDetailPage: FC = () => {
	const {groupId} = useParams<{groupId: string}>();
	const dispatch = useGlobalDispatch();
	const navigate = useNavigate();
	const {setMobileTitleOverride, setCrumbTrail} = useShellChrome();
	const {
		detail,
		detailLoading,
		detailErrorKind,
		updateLoading,
		members,
		membersLoading,
		membersErrorKind,
		addMemberLoading,
		removeMemberLoading,
		scheduleRules,
		scheduleLoading,
		scheduleErrorKind,
		createRuleLoading,
		updateRuleLoading,
		deleteRuleLoading
	} = useGlobalSelector(state => state.groupReducer);

	const [form, setForm] = useState<GroupFormValues>(EMPTY_GROUP_FORM);
	const [baselineForm, setBaselineForm] = useState<GroupFormValues>(EMPTY_GROUP_FORM);
	const [clientErrors, setClientErrors] = useState<GroupFormFieldErrors>({});
	const [clientCoachRowErrors, setClientCoachRowErrors] = useState<GroupCoachRowErrors>({});
	const [serverFieldErrors, setServerFieldErrors] = useState<GroupFormFieldErrors>({});
	const [serverCoachRowErrors, setServerCoachRowErrors] = useState<GroupCoachRowErrors>({});
	const [formBanner, setFormBanner] = useState<string | null>(null);
	const [pageSuccess, setPageSuccess] = useState<string | null>(null);
	const [submitMode, setSubmitMode] = useState<SubmitMode>(null);
	const [coachOptions, setCoachOptions] = useState<CoachV1Response[]>([]);
	const [activeSpecializations, setActiveSpecializations] = useState<SpecializationV1Response[]>([]);
	const formCardRef = useRef<HTMLDivElement>(null);
	const loadedDetailIdRef = useRef<number | null>(null);
	const [memberModalOpen, setMemberModalOpen] = useState(false);
	const [memberAddBanner, setMemberAddBanner] = useState<string | null>(null);
	const [memberAddFieldError, setMemberAddFieldError] = useState<string | null>(null);
	const [removeTarget, setRemoveTarget] = useState<GroupMemberV1Response | null>(null);
	const [ruleModalOpen, setRuleModalOpen] = useState(false);
	const [ruleModalMode, setRuleModalMode] = useState<"create" | "edit">("create");
	const [editingRule, setEditingRule] = useState<GroupScheduleRuleV1Response | undefined>();
	const [ruleBanner, setRuleBanner] = useState<string | null>(null);
	const [ruleFieldErrors, setRuleFieldErrors] = useState<ScheduleRuleFieldErrors | undefined>();

	useEffect(() => {
		if (!groupId) return;
		void dispatch(fetchGroupDetail(groupId));
		return () => {
			dispatch(groupActions.clearGroupDetail());
		};
	}, [dispatch, groupId]);

	useEffect(() => {
		if (detailErrorKind === "unauthorized") {
			void dispatch(logoutUser());
		}
		if (detailErrorKind === "notFound") {
			navigate("/groups", {replace: true});
		}
	}, [detailErrorKind, dispatch, navigate]);

	useEffect(() => {
		let cancelled = false;
		const service = AcademyPortalService.getInstance();
		void Promise.all([fetchAllActiveCoaches(service), fetchAllActiveSpecializations(service)])
			.then(([coaches, specializations]) => {
				if (cancelled) return;
				setCoachOptions(coaches);
				setActiveSpecializations(specializations);
			})
			.catch(() => {
				if (!cancelled) {
					setCoachOptions([]);
					setActiveSpecializations([]);
				}
			});
		return () => {
			cancelled = true;
		};
	}, []);

	const detailId = detail?.id;

	useEffect(() => {
		if (!groupId || detailId === undefined) return;
		void dispatch(fetchGroupMembers(groupId));
		void dispatch(fetchGroupScheduleRules(groupId));
	}, [dispatch, groupId, detailId]);

	const refreshGroupSnapshot = async () => {
		if (!groupId) return;
		await dispatch(fetchGroupMembers(groupId));
		await dispatch(fetchGroupScheduleRules(groupId));
		await dispatch(fetchGroupDetail(groupId));
	};

	useEffect(() => {
		if (!detail) return;
		const isNew = loadedDetailIdRef.current !== detail.id;
		loadedDetailIdRef.current = detail.id;
		const values = groupResponseToFormValues(detail);
		setForm(values);
		setBaselineForm(values);
		if (isNew) {
			setClientErrors({});
			setClientCoachRowErrors({});
			setServerFieldErrors({});
			setServerCoachRowErrors({});
			setFormBanner(null);
			setPageSuccess(null);
		}
	}, [detail]);

	const coachSelectOptions = useMemo(() => {
		const merged = new Map(coachOptions.map(coach => [coach.id, coach]));
		if (detail) {
			for (const assigned of detail.coaches) {
				if (!merged.has(assigned.id)) {
					merged.set(assigned.id, embedCoachToOption(assigned));
				}
			}
		}
		return Array.from(merged.values());
	}, [coachOptions, detail]);

	const specializationSelectOptions = useMemo(() => {
		if (!detail) return mergeCurrentSpecializationOption(activeSpecializations);
		return mergeCurrentSpecializationOption(activeSpecializations, {
			specialization_id: detail.specialization_id,
			specialization_name: detail.specialization_name,
			specialization_archived: detail.specialization_archived
		});
	}, [activeSpecializations, detail]);

	const displayName = detail?.name ?? "Группа";
	const subline = useMemo(() => (detail ? formatGroupDetailSubline(detail) : ""), [detail]);

	useEffect(() => {
		setMobileTitleOverride(displayName);
		setCrumbTrail([
			{label: "Группы", href: "/groups"},
			{label: displayName}
		]);
		return () => {
			setMobileTitleOverride(null);
			setCrumbTrail(null);
		};
	}, [displayName, setCrumbTrail, setMobileTitleOverride]);

	const isDirty = useMemo(() => isGroupFormDirty(form, baselineForm), [form, baselineForm]);

	const fieldError = (field: GroupFormField): string | undefined =>
		clientErrors[field] ?? serverFieldErrors[field];

	const coachRowError = (index: number): string | undefined =>
		clientCoachRowErrors[index] ?? serverCoachRowErrors[index];

	const mergedCoachRowErrors: GroupCoachRowErrors = {
		...serverCoachRowErrors,
		...clientCoachRowErrors
	};

	const focusFirstInvalidField = (
		errors: GroupFormFieldErrors,
		coachRowErrors: GroupCoachRowErrors = mergedCoachRowErrors
	) => {
		focusFirstGroupFormError(formCardRef.current, errors, coachRowErrors, GROUP_FIELD_FOCUS_ORDER);
	};

	const onFieldChange = (key: keyof GroupFormValues, value: string) => {
		setForm(prev => updateGroupFormValue(prev, key, value));
		setClientErrors(prev => clearGroupFieldErrorsOnChange(prev, key));
		setServerFieldErrors(prev => clearGroupFieldErrorsOnChange(prev, key));
		setFormBanner(null);
		setPageSuccess(null);
	};

	const onCoachIdsChange = (coachIds: string[]) => {
		setForm(prev => updateGroupCoachIds(prev, coachIds));
		setClientCoachRowErrors({});
		setServerCoachRowErrors({});
		setFormBanner(null);
		setPageSuccess(null);
	};

	const runPut = async (body: PutGroupV1Request, mode: SubmitMode) => {
		if (!groupId) return;
		setSubmitMode(mode);
		setFormBanner(null);
		setServerFieldErrors({});
		setServerCoachRowErrors({});
		try {
			const updated = await dispatch(putGroupV1({id: groupId, body})).unwrap();
			const values = groupResponseToFormValues(updated);
			setBaselineForm(values);
			setForm(values);
			setPageSuccess(
				mode === "status"
					? body.activity_status === "inactive"
						? STATUS_INACTIVE_SUCCESS
						: STATUS_ACTIVE_SUCCESS
					: SAVE_SUCCESS
			);
			setClientErrors({});
			setClientCoachRowErrors({});
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "notFound") {
				navigate("/groups", {replace: true});
				return;
			}
			if (failure.kind === "forbidden") {
				setFormBanner("Доступ только для администратора клуба.");
				return;
			}
			if (failure.kind === "conflict") {
				setFormBanner(GROUP_NAME_CONFLICT_BANNER);
				setServerFieldErrors({name: GROUP_NAME_CONFLICT_FIELD});
				focusFirstFieldByName(formCardRef.current, ["name"]);
				return;
			}
			if (failure.kind === "request") {
				if (mode === "status" && body.activity_status === "active") {
					setFormBanner(HALL_INACTIVE_BANNER);
					return;
				}
				const revalidate = validateGroupDetailForm(form);
				if (!revalidate.ok) {
					setClientErrors(revalidate.errors);
					setClientCoachRowErrors(revalidate.coachRowErrors);
					setFormBanner(DETAIL_VALIDATION_BANNER);
					focusFirstInvalidField(revalidate.errors, revalidate.coachRowErrors);
				} else {
					setFormBanner(DETAIL_VALIDATION_BANNER);
				}
				return;
			}
			setFormBanner(NETWORK_SAVE_BANNER);
		} finally {
			setSubmitMode(null);
		}
	};

	const handleSave = (event: FormEvent) => {
		event.preventDefault();
		if (updateLoading || !detail || !isDirty) return;
		const result = validateGroupDetailForm(form);
		if (!result.ok) {
			setClientErrors(result.errors);
			setClientCoachRowErrors(result.coachRowErrors);
			setFormBanner(DETAIL_VALIDATION_BANNER);
			focusFirstInvalidField(result.errors, result.coachRowErrors);
			return;
		}
		const body = groupFormToPutBody(form, detail.activity_status);
		if (!body) return;
		void runPut(body, "save");
	};

	const openMemberModal = () => {
		setMemberAddBanner(null);
		setMemberAddFieldError(null);
		setMemberModalOpen(true);
	};

	const closeMemberModal = () => {
		if (addMemberLoading) return;
		setMemberModalOpen(false);
		setMemberAddBanner(null);
		setMemberAddFieldError(null);
	};

	const handleAddMembers = async (athleteIds: number[]): Promise<number[]> => {
		if (!groupId || athleteIds.length === 0) return [];
		setMemberAddBanner(null);
		setMemberAddFieldError(null);

		const addedIds: number[] = [];
		let conflictCount = 0;
		let requestErrorCount = 0;
		let otherErrorCount = 0;

		for (const athleteId of athleteIds) {
			try {
				await dispatch(addGroupMember({groupId, body: {athlete_id: athleteId}})).unwrap();
				addedIds.push(athleteId);
			} catch (error) {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					void dispatch(logoutUser());
					break;
				}
				if (failure.kind === "conflict") {
					conflictCount += 1;
					continue;
				}
				if (failure.kind === "request") {
					requestErrorCount += 1;
					continue;
				}
				otherErrorCount += 1;
			}
		}

		if (addedIds.length > 0) {
			await refreshGroupSnapshot();
		}

		if (addedIds.length === athleteIds.length) {
			setMemberModalOpen(false);
			return addedIds;
		}

		if (addedIds.length > 0) {
			const skipped = athleteIds.length - addedIds.length;
			setMemberAddBanner(
				`Добавлено ${addedIds.length} из ${athleteIds.length}. Не добавлено: ${skipped}. Проверьте очередь и повторите.`
			);
			return addedIds;
		}

		if (conflictCount > 0) {
			setMemberAddBanner(MEMBER_DUPLICATE_BANNER);
			setMemberAddFieldError(MEMBER_DUPLICATE_FIELD);
			return addedIds;
		}
		if (requestErrorCount > 0) {
			setMemberAddBanner(MEMBER_ARCHIVED_BANNER);
			return addedIds;
		}
		if (otherErrorCount > 0) {
			setMemberAddBanner("Не удалось добавить. Проверьте сеть и попробуйте снова.");
		}
		return addedIds;
	};

	const confirmRemoveMember = async () => {
		if (!groupId || !removeTarget) return;
		try {
			await dispatch(
				removeGroupMember({groupId, athleteId: String(removeTarget.athlete_id)})
			).unwrap();
			setRemoveTarget(null);
			await refreshGroupSnapshot();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			setRemoveTarget(null);
		}
	};

	const openCreateRuleModal = () => {
		setRuleModalMode("create");
		setEditingRule(undefined);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		setRuleModalOpen(true);
	};

	const openEditRuleModal = (rule: GroupScheduleRuleV1Response) => {
		setRuleModalMode("edit");
		setEditingRule(rule);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		setRuleModalOpen(true);
	};

	const closeRuleModal = () => {
		if (createRuleLoading || updateRuleLoading) return;
		setRuleModalOpen(false);
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
	};

	const handleScheduleRuleSubmit = async (body: PostGroupScheduleRuleV1Request) => {
		if (!groupId) return;
		setRuleBanner(null);
		setRuleFieldErrors(undefined);
		try {
			if (ruleModalMode === "edit" && editingRule) {
				await dispatch(
					updateGroupScheduleRule({
						groupId,
						ruleId: String(editingRule.id),
						body
					})
				).unwrap();
			} else {
				await dispatch(createGroupScheduleRule({groupId, body})).unwrap();
			}
			setRuleModalOpen(false);
			await refreshGroupSnapshot();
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

	const handleDeleteRule = async (rule: GroupScheduleRuleV1Response) => {
		if (!groupId || deleteRuleLoading) return;
		try {
			await dispatch(deleteGroupScheduleRule({groupId, ruleId: String(rule.id)})).unwrap();
			await refreshGroupSnapshot();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
			}
		}
	};

	const handleToggleActivity = () => {
		if (updateLoading || !detail) return;
		const result = validateGroupDetailForm(form);
		if (!result.ok) {
			setClientErrors(result.errors);
			setClientCoachRowErrors(result.coachRowErrors);
			setFormBanner(DETAIL_VALIDATION_BANNER);
			focusFirstInvalidField(result.errors, result.coachRowErrors);
			return;
		}
		const nextStatus = detail.activity_status === "active" ? "inactive" : "active";
		const body = groupFormToPutBody(form, nextStatus);
		if (!body) return;
		void runPut(body, "status");
	};

	if (!groupId) {
		return null;
	}

	if (detailErrorKind === "forbidden" && !detail && !detailLoading) {
		return (
			<p className="academy-alert academy-alert--error groups-detail__page-message" role="alert">
				Доступ только для администратора клуба.
			</p>
		);
	}

	if (detailLoading && !detail) {
		return (
			<>
				<header className="page-head">
					<div>
						<h1>
							Группа{" "}
							<span className="data-table__status data-table__status--active">Активна</span>
						</h1>
					</div>
					<div className="page-head__actions">
						<Link className="btn" to="/groups">
						← К списку
						</Link>
					</div>
				</header>
				<div className="groups-detail__card groups-detail__card--loading">
					<div className="groups-detail__loading" role="status" aria-live="polite">
						<div className="data-table__spinner" aria-hidden="true"/>
						<p className="groups-detail__loading-text">Загрузка карточки…</p>
					</div>
					<div className="groups-detail__form" aria-hidden="true">
						<div className="groups-detail__skeleton-grid">
							<span className="groups-detail__skeleton-label"/>
							<span className="groups-detail__skeleton-input"/>
							<span className="groups-detail__skeleton-label"/>
							<span className="groups-detail__skeleton-input"/>
							<span className="groups-detail__skeleton-input groups-detail__skeleton-input--wide"/>
						</div>
					</div>
				</div>
			</>
		);
	}

	if (!detail) {
		if (detailErrorKind === "service" || detailErrorKind === "request") {
			return (
				<p className="academy-alert academy-alert--error groups-detail__page-message" role="alert">
					{DETAIL_LOAD_ERROR}{" "}
					<button type="button" className="btn btn--link" onClick={() => void dispatch(fetchGroupDetail(groupId))}>
						Повторить
					</button>
				</p>
			);
		}
		return null;
	}

	const status = groupActivityStatusLabel(detail.activity_status);
	const isActive = detail.activity_status === "active";
	const toggleLabel = isActive ? "Сделать неактивной" : "Вернуть в активные";
	const submitting = updateLoading;
	const saveLabel = submitMode === "save" && submitting ? "Сохранение…" : "Сохранить";
	const toggleButtonLabel = submitMode === "status" && submitting ? "Выполняется…" : toggleLabel;
	const statusBadgeId = "group-detail-status-badge";
	const formInfoBanner =
		submitMode === "save" && submitting
			? "Сохранение изменений…"
			: submitMode === "status" && submitting
				? "Меняем статус…"
				: null;
	const hideFormWhileStatusSubmit = submitMode === "status" && submitting;

	return (
		<>
			<header className="page-head">
				<div>
					<h1>
						{displayName}{" "}
						<span
							id={statusBadgeId}
							className={`data-table__status data-table__status--${status.active ? "active" : "inactive"}`}
						>
							{status.text}
						</span>
					</h1>
					<p className="page-head__sub">{subline}</p>
				</div>
				<div className="page-head__actions">
					<Link className="btn" to="/groups">
						← К списку
					</Link>
					<button
						type="button"
						className="btn"
						disabled={submitting}
						aria-label={toggleLabel}
						aria-describedby={statusBadgeId}
						aria-busy={submitMode === "status" && submitting ? true : undefined}
						onClick={handleToggleActivity}
					>
						{toggleButtonLabel}
					</button>
					<button
						type="submit"
						className="btn btn--primary"
						form="groupDetailForm"
						disabled={submitting || !isDirty}
						aria-busy={submitMode === "save" && submitting ? true : undefined}
					>
						{saveLabel}
					</button>
				</div>
			</header>

			{pageSuccess ? (
				<p className="academy-alert academy-alert--success groups-detail__page-message" role="status">
					{pageSuccess}
				</p>
			) : null}

			<div className="groups-detail__card" ref={formCardRef}>
				{formInfoBanner ? (
					<p className="academy-alert academy-alert--info groups-detail__form-banner" role="status">
						{formInfoBanner}
					</p>
				) : null}
				{!hideFormWhileStatusSubmit && !formInfoBanner && formBanner ? (
					<p className="academy-alert academy-alert--error groups-detail__form-banner" role="alert">
						{formBanner}
					</p>
				) : null}
				{!hideFormWhileStatusSubmit ? (
					<DesignForm id="groupDetailForm" className="groups-detail__form" onSubmit={handleSave}>
						<GroupFormFields
							mode="detail"
							form={form}
							fieldError={fieldError}
							coachRowError={coachRowError}
							coachRowErrors={mergedCoachRowErrors}
							onFieldChange={onFieldChange}
							onCoachIdsChange={onCoachIdsChange}
							idPrefix="group-detail"
							sectionHeading="h2"
							noteAsTextarea
							coachOptions={coachSelectOptions}
							specializationOptions={specializationSelectOptions}
							showSpecializationArchivedHint={Boolean(detail?.specialization_archived)}
							fieldsDisabled={submitting}
						/>
					</DesignForm>
				) : null}
			</div>

			<GroupPricingSection
				groupId={groupId}
				onUnauthorized={() => void dispatch(logoutUser())}
			/>

			<GroupMembersSection
				members={members}
				occupied={detail.members_count}
				loading={membersLoading}
				errorKind={membersErrorKind}
				onAdd={openMemberModal}
				onRemove={member => setRemoveTarget(member)}
			/>

			<GroupScheduleSection
				rules={scheduleRules}
				loading={scheduleLoading}
				deleteLoading={deleteRuleLoading}
				errorKind={scheduleErrorKind}
				onAdd={openCreateRuleModal}
				onEdit={openEditRuleModal}
				onDelete={handleDeleteRule}
			/>

			<GroupMemberAddModal
				open={memberModalOpen}
				groupId={Number(groupId)}
				submitting={addMemberLoading}
				bannerError={memberAddBanner}
				fieldError={memberAddFieldError}
				onClose={closeMemberModal}
				onSubmit={handleAddMembers}
				onClearErrors={() => {
					setMemberAddBanner(null);
					setMemberAddFieldError(null);
				}}
			/>

			<GroupMemberRemoveConfirmModal
				open={removeTarget !== null}
				memberName={
					removeTarget
						? formatGroupMemberName(
								removeTarget.first_name,
								removeTarget.last_name,
								removeTarget.patronymic
							)
						: ""
				}
				submitting={removeMemberLoading}
				onClose={() => {
					if (!removeMemberLoading) setRemoveTarget(null);
				}}
				onConfirm={() => void confirmRemoveMember()}
			/>

			<GroupScheduleRuleModal
				open={ruleModalOpen}
				mode={ruleModalMode}
				initialRule={editingRule}
				submitting={createRuleLoading || updateRuleLoading}
				bannerError={ruleBanner}
				serverFieldErrors={ruleFieldErrors}
				onClose={closeRuleModal}
				onSubmit={body => void handleScheduleRuleSubmit(body)}
				onClearServerErrors={() => {
					setRuleBanner(null);
					setRuleFieldErrors(undefined);
				}}
			/>
		</>
	);
};

export default GroupDetailPage;