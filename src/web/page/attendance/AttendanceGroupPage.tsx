import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import {Link, useNavigate, useParams, useSearchParams} from "react-router-dom";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import {AttendanceSessionPhase} from "../../../api/models/attendance/AttendanceSessionPhase";
import GroupMemberV1Response from "../../../api/models/group/GroupMemberV1Response";
import PutGroupAttendanceV1Request from "../../../api/models/attendance/PutGroupAttendanceV1Request";
import AthletePaymentAlertV1 from "../../../api/models/attendance/AthletePaymentAlertV1";
import AttendanceWarningV1 from "../../../api/models/attendance/AttendanceWarningV1";
import {useGlobalDispatch} from "../../../data/state/store";
import {logoutUser} from "../../../data/state/user/UserTokenReducer";
import AttendanceMemberRow, {AttendanceStatus} from "../../component/attendance/AttendanceMemberRow";
import {useShellChrome} from "../../component/app_shell/ShellChromeContext";
import {
	attendancePhaseClassName,
	attendancePhaseLabel,
	attendanceSessionDateTimeAttr,
	formatAttendanceDetailSessionLine
} from "../../util/attendanceSessionDisplay";
import {AdminNavSvgIcon} from "../../component/app_shell/adminNavIcons";
import {parseOccurrenceDateParam, useAttendanceOccurrenceDate} from "../../util/attendanceSessionDate";

const LOAD_ERROR =
	"Не удалось загрузить отметки занятия. Проверьте соединение и попробуйте снова.";
const SESSION_LOAD_ERROR = "Занятие не найдено или недоступно для этой группы.";
const FORBIDDEN_COPY = "Доступ только для администратора клуба.";
const SAVE_ERROR = "Не удалось сохранить отметки. Проверьте сеть и попробуйте снова.";
const SAVE_SUCCESS = "Отметки сохранены";
const SAVE_VALIDATION =
	"Не удалось сохранить: проверьте, что все отмеченные спортсмены ещё в группе.";
const SESSION_CANCELLED_COPY = "Тренировка отменена. Отметки посещаемости недоступны.";

type LocalMarks = Record<number, AttendanceStatus | null>;

const parseSessionIdParam = (raw: string | null): number | null => {
	if (!raw) return null;
	const id = Number(raw);
	if (!Number.isFinite(id) || id <= 0) return null;
	return id;
};

const marksFromResponse = (
	members: GroupMemberV1Response[],
	marks: {athlete_id: number; status: string}[]
): LocalMarks => {
	const byAthlete = new Map(marks.map(mark => [mark.athlete_id, mark.status as AttendanceStatus]));
	const next: LocalMarks = {};
	for (const member of members) {
		const status = byAthlete.get(member.athlete_id);
		next[member.athlete_id] =
			status === "present" || status === "absent" || status === "sick" ? status : null;
	}
	return next;
};

const marksEqual = (a: LocalMarks, b: LocalMarks, athleteIds: number[]): boolean =>
	athleteIds.every(id => (a[id] ?? null) === (b[id] ?? null));

const AttendanceGroupPage: FC = () => {
	const {groupId} = useParams<{groupId: string}>();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const dispatch = useGlobalDispatch();
	const service = useMemo(() => AcademyPortalService.getInstance(), []);
	const {listHref} = useAttendanceOccurrenceDate();
	const {setMobileTitleOverride, setCrumbTrail} = useShellChrome();

	const sessionId = parseSessionIdParam(searchParams.get("session_id"));
	const listOccurrenceDate = parseOccurrenceDateParam(searchParams.get("occurrence_date"));

	const [groupTitle, setGroupTitle] = useState("");
	const [sessionPhase, setSessionPhase] = useState<AttendanceSessionPhase | null>(null);
	const [occurrenceDate, setOccurrenceDate] = useState("");
	const [startTime, setStartTime] = useState("");
	const [endTime, setEndTime] = useState("");
	const [members, setMembers] = useState<GroupMemberV1Response[]>([]);
	const [localMarks, setLocalMarks] = useState<LocalMarks>({});
	const [serverMarks, setServerMarks] = useState<LocalMarks>({});
	const [loading, setLoading] = useState(true);
	const [errorKind, setErrorKind] = useState<string | undefined>();
	const [savePending, setSavePending] = useState(false);
	const [saveBanner, setSaveBanner] = useState<string | null>(null);
	const [pageSuccess, setPageSuccess] = useState<string | null>(null);
	const [saveWarning, setSaveWarning] = useState<string | null>(null);
	const [paymentAlerts, setPaymentAlerts] = useState<Map<number, AthletePaymentAlertV1>>(new Map());
	const [sessionsWarnings, setSessionsWarnings] = useState<Map<number, AttendanceWarningV1>>(new Map());

	const athleteIds = useMemo(() => members.map(member => member.athlete_id), [members]);
	const isDirty = useMemo(
		() => !marksEqual(localMarks, serverMarks, athleteIds),
		[athleteIds, localMarks, serverMarks]
	);

	const backHref = listHref(listOccurrenceDate);

	useEffect(() => {
		if (!sessionId) {
			navigate(backHref, {replace: true});
		}
	}, [backHref, navigate, sessionId]);

	const loadData = useCallback(async () => {
		if (!groupId || !sessionId) return;
		setLoading(true);
		setErrorKind(undefined);
		setSaveBanner(null);
		setPageSuccess(null);
		setSaveWarning(null);
		setSessionsWarnings(new Map());
		try {
			const [group, membersResponse, attendanceResponse] = await Promise.all([
				service.getGroupV1(groupId),
				service.getGroupMembersV1(groupId),
				service.getGroupAttendanceV1(groupId, sessionId)
			]);
			const summaryRows = await service
				.getAttendanceSessionsSummaryV1(attendanceResponse.occurrence_date)
				.catch(() => []);
			const summaryMatch = summaryRows.find(row => row.session_id === sessionId);
			if (summaryMatch?.cancelled) {
				setGroupTitle(group.name);
				setOccurrenceDate(attendanceResponse.occurrence_date);
				setStartTime(attendanceResponse.start_time);
				setEndTime(attendanceResponse.end_time);
				setMembers([]);
				setLocalMarks({});
				setServerMarks({});
				setSessionPhase(null);
				setErrorKind("cancelled");
				return;
			}
			const memberList = membersResponse.members;
			const marks = marksFromResponse(memberList, attendanceResponse.marks);
			setGroupTitle(group.name);
			setOccurrenceDate(attendanceResponse.occurrence_date);
			setStartTime(attendanceResponse.start_time);
			setEndTime(attendanceResponse.end_time);
			setMembers(memberList);
			setLocalMarks(marks);
			setServerMarks(marks);
			const alerts = attendanceResponse.payment_alerts ?? [];
			setPaymentAlerts(new Map(alerts.map(alert => [alert.athlete_id, alert])));
			setSessionPhase(summaryMatch?.session_phase ?? null);
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "notFound" || failure.kind === "request") {
				setMembers([]);
				setLocalMarks({});
				setServerMarks({});
				setErrorKind(failure.kind === "request" ? "session" : failure.kind);
				return;
			}
			setMembers([]);
			setLocalMarks({});
			setServerMarks({});
			setErrorKind(failure.kind);
		} finally {
			setLoading(false);
		}
	}, [dispatch, groupId, service, sessionId]);

	useEffect(() => {
		void loadData();
	}, [loadData]);

	useEffect(() => {
		setMobileTitleOverride(groupTitle || "Посещаемость");
		setCrumbTrail(
			groupTitle
				? [
						{label: "Посещаемость", href: backHref},
						{label: groupTitle}
				  ]
				: [{label: "Посещаемость", href: backHref}]
		);
		return () => {
			setMobileTitleOverride(null);
			setCrumbTrail(null);
		};
	}, [backHref, groupTitle, setCrumbTrail, setMobileTitleOverride]);

	const onStatus = (athleteId: number, status: AttendanceStatus | null) => {
		setPageSuccess(null);
		setSaveBanner(null);
		setLocalMarks(prev => ({...prev, [athleteId]: status}));
	};

	const saveMarks = async () => {
		if (!groupId || !sessionId || savePending || members.length === 0) return;
		const marks = Object.entries(localMarks)
			.filter((entry): entry is [string, AttendanceStatus] => entry[1] !== null)
			.map(([athleteId, status]) => ({
				athlete_id: Number(athleteId),
				status
			}));
		const body: PutGroupAttendanceV1Request = {
			session_id: sessionId,
			marks
		};
		setSavePending(true);
		setSaveBanner(null);
		setPageSuccess(null);
		setSaveWarning(null);
		try {
			const response = await service.putGroupAttendanceV1(groupId, body);
			const nextMarks = marksFromResponse(members, response.marks);
			setLocalMarks(nextMarks);
			setServerMarks(nextMarks);
			const alerts = response.payment_alerts ?? [];
			setPaymentAlerts(new Map(alerts.map(alert => [alert.athlete_id, alert])));
			const warnings = response.warnings ?? [];
			setSessionsWarnings(new Map(warnings.map(warning => [warning.athlete_id, warning])));
			setPageSuccess(SAVE_SUCCESS);
			if (warnings.length > 0) {
				const count = new Set(warnings.map(warning => warning.athlete_id)).size;
				setSaveWarning(
					`После сохранения: у ${count} спортсменов есть предупреждения по посещениям. Явка сохранена — отметки не блокируются.`
				);
			}
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "request") {
				const code = failure.message?.toLowerCase() ?? "";
				if (code.includes("session_cancelled") || code.includes("cancelled")) {
					setSaveBanner(SESSION_CANCELLED_COPY);
				} else {
					setSaveBanner(SAVE_VALIDATION);
				}
			} else if (failure.kind === "forbidden") {
				setSaveBanner(FORBIDDEN_COPY);
			} else {
				setSaveBanner(SAVE_ERROR);
			}
		} finally {
			setSavePending(false);
		}
	};

	const loadAlert = useMemo(() => {
		if (errorKind === "forbidden") return FORBIDDEN_COPY;
		if (errorKind === "cancelled") return SESSION_CANCELLED_COPY;
		if (errorKind === "session") return SESSION_LOAD_ERROR;
		if (errorKind) return LOAD_ERROR;
		return null;
	}, [errorKind]);

	const isEmpty = !loading && !errorKind && members.length === 0;
	const canSave = !loading && !errorKind && members.length > 0 && !savePending && sessionId !== null;
	const saveDisabled = !canSave || !isDirty;

	const sessionLine =
		occurrenceDate && startTime && endTime
			? formatAttendanceDetailSessionLine(occurrenceDate, startTime, endTime)
			: "";

	return (
		<>
			<header className="page-head attendance-detail-head">
				<div>
					<h1 id="attendance-group-heading">{groupTitle || "Группа"}</h1>
					{!loading && sessionLine ? (
						<p className="page-head__sub attendance-detail__session-line" id="attendance-group-session-line">
							<time dateTime={attendanceSessionDateTimeAttr(occurrenceDate, startTime, endTime)}>
								{sessionLine}
							</time>
							{sessionPhase ? (
								<span
									className={attendancePhaseClassName(sessionPhase)}
									title={`session_phase: ${sessionPhase}`}
								>
									{attendancePhaseLabel(sessionPhase)}
								</span>
							) : null}
						</p>
					) : null}
				</div>
				<div className="page-head__actions">
					<Link className="btn" to={backHref} id="attendance-back-link">
						← К списку
					</Link>
					{!isEmpty ? (
						<button
							type="button"
							className="btn btn--primary"
							id="attendance-save-top"
							disabled={saveDisabled}
							onClick={() => void saveMarks()}
						>
							{savePending ? "Сохранение…" : "✓ Сохранить отметки"}
						</button>
					) : null}
				</div>
			</header>

			{loadAlert ? (
				<p className="academy-alert academy-alert--error" role="alert">
					{loadAlert}{" "}
					{errorKind !== "forbidden" && errorKind !== "session" && errorKind !== "cancelled" ? (
						<button type="button" className="btn btn--small" onClick={() => void loadData()}>
							Повторить
						</button>
					) : null}
					{errorKind === "session" || errorKind === "cancelled" ? (
						<Link className="btn btn--small" to={backHref}>
						← К списку
						</Link>
					) : null}
				</p>
			) : null}

			{pageSuccess ? (
				<p className="academy-alert academy-alert--success" role="status">
					{pageSuccess}
				</p>
			) : null}

			{saveBanner ? (
				<p className="academy-alert academy-alert--error" role="alert">
					{saveBanner}
				</p>
			) : null}

			{saveWarning ? (
				<p className="academy-alert academy-alert--notice attendance-sessions-banner" role="status">
					{saveWarning}
				</p>
			) : null}

			<section
				className="attendance-panel"
				aria-label="Состав и отметки посещаемости за занятие"
				aria-busy={loading || undefined}
			>
				{loading ? (
					<div className="attendance-skeleton" aria-label="Загрузка посещаемости">
						<div className="attendance-skeleton__row"/>
						<div className="attendance-skeleton__row"/>
						<div className="attendance-skeleton__row"/>
					</div>
				) : null}

				{isEmpty ? (
					<div className="attendance-empty" role="status">
						<span className="attendance-empty__icon" aria-hidden="true">
							<AdminNavSvgIcon iconKey="athletes"/>
						</span>
						В этой группе пока нет спортсменов
					</div>
				) : null}

				{!loading && !errorKind && members.length > 0 ? (
					<ul className="attendance-list" id="attendance-list">
						{members.map(member => (
							<AttendanceMemberRow
								key={member.athlete_id}
								member={member}
								status={localMarks[member.athlete_id] ?? null}
								paymentAlert={paymentAlerts.get(member.athlete_id)}
								sessionsWarning={sessionsWarnings.get(member.athlete_id)}
								onStatus={status => onStatus(member.athlete_id, status)}
							/>
						))}
					</ul>
				) : null}

				<footer className="attendance-panel__foot attendance-panel__foot--sticky">
					<p className="attendance-panel__disclaimer">
						При «Пришёл» списывается одно занятие. Если занятий не осталось, отметку всё равно можно
						сохранить — с предупреждением, если это разрешено в тарифе спортсмена.
					</p>
					<div className="attendance-panel__save">
						<button
							type="button"
							className="btn btn--primary"
							id="attendance-save-foot"
							disabled={saveDisabled || isEmpty}
							aria-disabled={saveDisabled || isEmpty}
							onClick={() => void saveMarks()}
						>
							{savePending ? "Сохранение…" : "Сохранить отметки"}
						</button>
					</div>
				</footer>
			</section>
		</>
	);
};

export default AttendanceGroupPage;