import React, {
	ChangeEvent,
	FC,
	KeyboardEvent,
	MouseEvent,
	useCallback,
	useEffect,
	useMemo,
	useState
} from "react";
import {useNavigate} from "react-router-dom";
import AcademyPortalService from "../../../api/AcademyPortalService";
import AttendanceSessionSummaryV1Response from "../../../api/models/attendance/AttendanceSessionSummaryV1Response";
import {toApiFailure} from "../../../api/ApiError";
import {useGlobalDispatch} from "../../../data/state/store";
import {logoutUser} from "../../../data/state/user/UserTokenReducer";
import {useAttendanceOccurrenceDate} from "../../util/attendanceSessionDate";
import {
	attendancePhaseAriaHint,
	attendancePhaseClassName,
	attendancePhaseLabel,
	formatAttendanceSlotTimeRange
} from "../../util/attendanceSessionDisplay";
import {formatDateRu} from "../../util/athleteDisplay";
import {formatScheduleTimeToken} from "../../util/groupScheduleDisplay";
import {AdminNavSvgIcon} from "../../component/app_shell/adminNavIcons";
import {sessionSlotStatusClassName} from "../../util/groupTrainingSessions";

const LIST_LOAD_ERROR =
	"Не удалось загрузить сводку посещаемости. Проверьте соединение и попробуйте снова.";
const FORBIDDEN_COPY = "Доступ только для администратора клуба.";

const AttendancePage: FC = () => {
	const dispatch = useGlobalDispatch();
	const navigate = useNavigate();
	const service = useMemo(() => AcademyPortalService.getInstance(), []);
	const {occurrenceDate, setOccurrenceDate, goToday, shiftDay} = useAttendanceOccurrenceDate();

	const [rows, setRows] = useState<AttendanceSessionSummaryV1Response[]>([]);
	const [loading, setLoading] = useState(true);
	const [errorKind, setErrorKind] = useState<string | undefined>();
	const loadSummary = useCallback(async () => {
		setLoading(true);
		setErrorKind(undefined);
		try {
			const data = await service.getAttendanceSessionsSummaryV1(occurrenceDate);
			setRows(data);
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			setRows([]);
			setErrorKind(failure.kind);
		} finally {
			setLoading(false);
		}
	}, [dispatch, service, occurrenceDate]);

	useEffect(() => {
		void loadSummary();
	}, [loadSummary]);

	const onDateInput = (event: ChangeEvent<HTMLInputElement>) => {
		if (event.target.value) setOccurrenceDate(event.target.value);
	};

	const openOccurrenceDatePicker = (event: MouseEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		if (input.disabled) return;
		if (typeof input.showPicker !== "function") return;
		try {
			input.showPicker();
		} catch {
			/* уже открыт или браузер отклонил в этом контексте */
		}
	};

	const openSession = (row: AttendanceSessionSummaryV1Response) => {
		const params = new URLSearchParams();
		params.set("session_id", String(row.session_id));
		if (row.occurrence_date !== occurrenceDate) {
			params.set("occurrence_date", row.occurrence_date);
		} else if (occurrenceDate) {
			params.set("occurrence_date", occurrenceDate);
		}
		navigate(`/attendance/groups/${row.group_id}?${params.toString()}`);
	};

	const rowAriaLabel = (row: AttendanceSessionSummaryV1Response): string => {
		const time = formatAttendanceSlotTimeRange(row.start_time, row.end_time);
		const phase = attendancePhaseAriaHint(row.session_phase);
		return `Отметить: ${row.title}, ${time}, ${phase}`;
	};

	const onRowKey = (event: KeyboardEvent<HTMLTableRowElement>, row: AttendanceSessionSummaryV1Response) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			openSession(row);
		}
	};

	const listAlert = useMemo(() => {
		if (errorKind === "forbidden") return FORBIDDEN_COPY;
		if (errorKind) return LIST_LOAD_ERROR;
		return null;
	}, [errorKind]);

	const showEmpty = !loading && !errorKind && rows.length === 0;

	return (
		<>
			<header className="page-head">
				<div>
					<h1>Посещаемость</h1>
					<p className="page-head__sub">
						Занятия по расписанию на выбранный день. Строка — одно занятие; откройте, чтобы отметить состав.
					</p>
				</div>
			</header>

			<div
				className="attendance-toolbar attendance-toolbar--list data-table-toolbar"
				role="group"
				aria-label="Дата посещаемости"
			>
				<label className="academy-field academy-field--date attendance-date-field">
					<span className="academy-field__label">Дата</span>
					<span className="attendance-date-picker">
						<span className="attendance-date-picker__text" aria-hidden="true">
							{formatDateRu(occurrenceDate)}
						</span>
						<input
							className="attendance-date-picker__input academy-field__control academy-field__control--toolbar"
							type="date"
							name="attendance_occurrence_date"
							autoComplete="off"
							id="attendance-occurrence-date"
							value={occurrenceDate}
							aria-label={`Дата занятий, ${formatDateRu(occurrenceDate)}`}
							disabled={loading}
							onChange={onDateInput}
							onClick={openOccurrenceDatePicker}
						/>
					</span>
				</label>
				<div className="attendance-toolbar__date-nav">
					<button type="button" className="btn btn--small" id="attendance-today" onClick={goToday}>
						Сегодня
					</button>
					<button
						type="button"
						className="btn btn--small"
						id="attendance-prev"
						aria-label="Предыдущий день"
						disabled={loading}
						onClick={() => shiftDay(-1)}
					>
						←
					</button>
					<button
						type="button"
						className="btn btn--small"
						id="attendance-next"
						aria-label="Следующий день"
						disabled={loading}
						onClick={() => shiftDay(1)}
					>
						→
					</button>
				</div>
			</div>

			{listAlert ? (
				<p className="academy-alert academy-alert--error" role="alert">
					{listAlert}{" "}
					{errorKind !== "forbidden" ? (
						<button type="button" className="btn btn--small" onClick={() => void loadSummary()}>
							Повторить
						</button>
					) : null}
				</p>
			) : null}

			{showEmpty ? (
				<div className="attendance-empty" role="status">
					<span className="attendance-empty__icon" aria-hidden="true">
						<AdminNavSvgIcon iconKey="attendance"/>
					</span>
					В этот день по расписанию тренировок нет
				</div>
			) : null}

			{!showEmpty ? (
				<div
					className="data-table-wrap data-table-wrap--stacked"
					aria-busy={loading || undefined}
					aria-label={loading ? "Загрузка сводки посещаемости" : undefined}
				>
					{loading ? (
						<div className="attendance-skeleton attendance-skeleton--table">
							<div className="attendance-skeleton__row"/>
							<div className="attendance-skeleton__row"/>
							<div className="attendance-skeleton__row"/>
						</div>
					) : (
						<table className="data-table attendance-sessions-table">
							<thead>
								<tr>
									<th scope="col">Группа</th>
									<th scope="col">Время</th>
									<th scope="col">Занятие</th>
									<th scope="col">Пришли</th>
									<th scope="col">Не пришли</th>
									<th scope="col">Болеют</th>
									<th scope="col">Не отмечено</th>
								</tr>
							</thead>
							<tbody>
								{rows.map(row => {
									const timeLabel = formatAttendanceSlotTimeRange(row.start_time, row.end_time);
									const startToken = formatScheduleTimeToken(row.start_time);
									if (row.cancelled) {
										return (
											<tr
												key={row.session_id}
												className="attendance-sessions-table__row--cancelled"
											>
												<td className="data-table__cell-primary" data-label="Группа">
													<p className="attendance-sessions-table__title">{row.title}</p>
													{row.hall_name ? (
														<p className="data-table__meta">{row.hall_name}</p>
													) : null}
												</td>
												<td className="attendance-sessions-table__time" data-label="Время">
													<time dateTime={`${row.occurrence_date}T${startToken}`}>
														{timeLabel}
													</time>
												</td>
												<td className="attendance-sessions-table__phase" data-label="Занятие">
													<span className={sessionSlotStatusClassName("cancelled")}>
														Отменено
													</span>
												</td>
												<td
													className="attendance-sessions-table__count attendance-sessions-table__count--muted"
													data-label="Пришли"
													aria-hidden="true"
												>
													—
												</td>
												<td
													className="attendance-sessions-table__count attendance-sessions-table__count--muted"
													data-label="Не пришли"
													aria-hidden="true"
												>
													—
												</td>
												<td
													className="attendance-sessions-table__count attendance-sessions-table__count--muted"
													data-label="Болеют"
													aria-hidden="true"
												>
													—
												</td>
												<td
													className="attendance-sessions-table__count attendance-sessions-table__count--muted"
													data-label="Не отмечено"
													aria-hidden="true"
												>
													—
												</td>
											</tr>
										);
									}
									return (
										<tr
											key={row.session_id}
											className="data-table__row--interactive"
											tabIndex={0}
											role="link"
											aria-label={rowAriaLabel(row)}
											onClick={() => openSession(row)}
											onKeyDown={event => onRowKey(event, row)}
										>
											<td className="data-table__cell-primary" data-label="Группа">
												<p className="attendance-sessions-table__title">{row.title}</p>
												{row.hall_name ? (
													<p className="data-table__meta">{row.hall_name}</p>
												) : null}
											</td>
											<td className="attendance-sessions-table__time" data-label="Время">
												<time dateTime={`${row.occurrence_date}T${startToken}`}>{timeLabel}</time>
											</td>
											<td className="attendance-sessions-table__phase" data-label="Занятие">
												<span
													className={attendancePhaseClassName(row.session_phase)}
													title={`session_phase: ${row.session_phase}`}
												>
													{attendancePhaseLabel(row.session_phase)}
												</span>
											</td>
											<td
												className="attendance-sessions-table__count attendance-count--present"
												data-label="Пришли"
											>
												{row.present}
											</td>
											<td
												className="attendance-sessions-table__count attendance-count--absent"
												data-label="Не пришли"
											>
												{row.absent}
											</td>
											<td
												className="attendance-sessions-table__count attendance-count--sick"
												data-label="Болеют"
											>
												{row.sick}
											</td>
											<td
												className="attendance-sessions-table__count attendance-count--unmarked"
												data-label="Не отмечено"
											>
												{row.unmarked}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					)}
				</div>
			) : null}
		</>
	);
};

export default AttendancePage;