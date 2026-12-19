import React, {FC, FormEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import AthleteV1Response from "../../../api/models/athlete/AthleteV1Response";
import {
	MEMBER_CANDIDATES_SEARCH_LIMIT,
	RECENT_CANDIDATES_PAGE_SIZE
} from "../../../api/constants/groupMemberCandidates";
import {MEMBER_SEARCH_Q_MAX_LEN, trimToMax} from "../../../api/constants/groupFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import TextField from "../common/text_field/TextField";
import {activityStatusLabel, formatAthletePhoneDisplay} from "../../util/athleteDisplay";
import {formatGroupMemberName} from "../../util/groupDisplay";

export type GroupMemberAddModalProps = {
	open: boolean;
	groupId: number;
	submitting: boolean;
	bannerError?: string | null;
	fieldError?: string | null;
	onClose: () => void;
	/** Последовательное добавление на стороне страницы; возвращает id успешно добавленных. */
	onSubmit: (athleteIds: number[]) => Promise<number[]>;
	onClearErrors?: () => void;
};

const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_INPUT_ID = "member-add-search";
const MEMBER_ADD_LISTBOX_ID = "member-add-listbox";
const CANDIDATES_LOAD_ERROR =
	"Не удалось загрузить список. Проверьте соединение и попробуйте снова.";
const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const GroupMemberAddModal: FC<GroupMemberAddModalProps> = ({
	open,
	groupId,
	submitting,
	bannerError,
	fieldError,
	onClose,
	onSubmit,
	onClearErrors
}) => {
	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [results, setResults] = useState<AthleteV1Response[]>([]);
	const [total, setTotal] = useState(0);
	const [searchLoading, setSearchLoading] = useState(false);
	const [loadMoreLoading, setLoadMoreLoading] = useState(false);
	const [recentHintShown, setRecentHintShown] = useState(false);
	const [candidatesError, setCandidatesError] = useState<string | null>(null);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const [queue, setQueue] = useState<AthleteV1Response[]>([]);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const pickRef = useRef<HTMLDivElement>(null);
	const queueRef = useRef<HTMLDivElement>(null);
	const blurCloseTimerRef = useRef<number | null>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);
	const fetchSeqRef = useRef(0);
	const prevDebouncedQRef = useRef("");

	const queueIds = useMemo(() => new Set(queue.map(athlete => athlete.id)), [queue]);

	const isSearchFieldFocused = () => document.activeElement?.id === SEARCH_INPUT_ID;

	const cancelScheduledDropdownClose = useCallback(() => {
		if (blurCloseTimerRef.current !== null) {
			window.clearTimeout(blurCloseTimerRef.current);
			blurCloseTimerRef.current = null;
		}
	}, []);

	const scheduleDropdownClose = useCallback(() => {
		cancelScheduledDropdownClose();
		blurCloseTimerRef.current = window.setTimeout(() => {
			blurCloseTimerRef.current = null;
			const active = document.activeElement;
			if (active?.id === SEARCH_INPUT_ID) return;
			if (active && pickRef.current?.contains(active)) return;
			if (active && queueRef.current?.contains(active)) return;
			setDropdownOpen(false);
		}, 0);
	}, [cancelScheduledDropdownClose]);

	const resetCandidateList = useCallback(() => {
		setResults([]);
		setTotal(0);
		setSearchLoading(false);
		setLoadMoreLoading(false);
		setCandidatesError(null);
	}, []);

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setSearchInput("");
			setDebouncedQ("");
			prevDebouncedQRef.current = "";
			resetCandidateList();
			setRecentHintShown(false);
			setCandidatesError(null);
			setDropdownOpen(false);
			setQueue([]);
			fetchSeqRef.current += 1;
			onClearErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, onClearErrors, resetCandidateList]);

	useEffect(() => cancelScheduledDropdownClose, [cancelScheduledDropdownClose]);

	useEffect(() => {
		if (!open) return;
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [open, searchInput]);

	const loadRecent = useCallback(
		async (offset: number, append: boolean) => {
			if (!open) return;
			const seq = ++fetchSeqRef.current;
			setCandidatesError(null);
			if (append) {
				setLoadMoreLoading(true);
			} else {
				setSearchLoading(true);
			}
			try {
				const payload = await AcademyPortalService.getInstance().getGroupMemberCandidatesV1(groupId, {
					limit: RECENT_CANDIDATES_PAGE_SIZE,
					offset
				});
				if (seq !== fetchSeqRef.current) return;
				setTotal(payload.total);
				setResults(prev => (append ? [...prev, ...payload.athletes] : payload.athletes));
				setCandidatesError(null);
			} catch {
				if (seq !== fetchSeqRef.current) return;
				if (!append) {
					setResults([]);
					setTotal(0);
					setCandidatesError(CANDIDATES_LOAD_ERROR);
				}
			} finally {
				if (seq === fetchSeqRef.current) {
					setSearchLoading(false);
					setLoadMoreLoading(false);
				}
			}
		},
		[groupId, open]
	);

	const startRecentHint = useCallback(() => {
		if (debouncedQ) return;
		setRecentHintShown(true);
		void loadRecent(0, false);
	}, [debouncedQ, loadRecent]);

	const toggleQueueAthlete = useCallback(
		(athlete: AthleteV1Response) => {
			cancelScheduledDropdownClose();
			setQueue(prev => {
				if (prev.some(item => item.id === athlete.id)) {
					return prev.filter(item => item.id !== athlete.id);
				}
				return [...prev, athlete];
			});
			onClearErrors?.();
		},
		[cancelScheduledDropdownClose, onClearErrors]
	);

	const removeFromQueue = useCallback((athleteId: number) => {
		setQueue(prev => prev.filter(item => item.id !== athleteId));
		onClearErrors?.();
	}, [onClearErrors]);

	useEffect(() => {
		if (!open) return;
		const prevQ = prevDebouncedQRef.current;
		prevDebouncedQRef.current = debouncedQ;

		if (debouncedQ) {
			const seq = ++fetchSeqRef.current;
			setRecentHintShown(false);
			setCandidatesError(null);
			setSearchLoading(true);
			void AcademyPortalService.getInstance()
				.getGroupMemberCandidatesV1(groupId, {
					q: debouncedQ,
					limit: MEMBER_CANDIDATES_SEARCH_LIMIT,
					offset: 0
				})
				.then(payload => {
					if (seq !== fetchSeqRef.current) return;
					setTotal(payload.total);
					setResults(payload.athletes);
					setCandidatesError(null);
				})
				.catch(() => {
					if (seq !== fetchSeqRef.current) return;
					setResults([]);
					setTotal(0);
					setCandidatesError(CANDIDATES_LOAD_ERROR);
				})
				.finally(() => {
					if (seq === fetchSeqRef.current) setSearchLoading(false);
				});
			return () => {
				fetchSeqRef.current += 1;
			};
		}

		if (prevQ && !debouncedQ && searchInput.trim() === "") {
			resetCandidateList();
			if (isSearchFieldFocused()) {
				setRecentHintShown(true);
				void loadRecent(0, false);
			} else {
				setRecentHintShown(false);
			}
		}
	}, [debouncedQ, groupId, loadRecent, open, resetCandidateList, searchInput]);

	useEffect(() => {
		if (open) return;
		const el = returnFocusRef.current;
		if (el && typeof el.focus === "function") el.focus();
	}, [open]);

	useEffect(() => {
		if (!open) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !submitting) {
				event.preventDefault();
				onClose();
			}
			if (event.key === "Tab" && dialogRef.current) {
				const nodes = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
				if (nodes.length === 0) return;
				const first = nodes[0];
				const last = nodes[nodes.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open, onClose, submitting]);

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || queue.length === 0) return;
		const ids = queue.map(athlete => athlete.id);
		void onSubmit(ids).then(addedIds => {
			if (addedIds.length === 0) return;
			setQueue(prev => prev.filter(athlete => !addedIds.includes(athlete.id)));
			setResults(prev => prev.filter(athlete => !addedIds.includes(athlete.id)));
		});
	};

	if (!open || !Number.isFinite(groupId) || groupId <= 0) return null;

	const canSubmit = queue.length > 0 && !submitting;
	const searchPending = Boolean(searchInput.trim()) && !debouncedQ;
	const inSearchMode = Boolean(debouncedQ) || searchPending;
	const listboxLabel = inSearchMode ? "Результаты поиска" : "Недавние кандидаты";
	const showPick = dropdownOpen && (inSearchMode || recentHintShown);
	const listLoading = searchLoading || searchPending;
	const showLoadMore =
		!inSearchMode &&
		recentHintShown &&
		results.length > 0 &&
		results.length < total &&
		!listLoading &&
		!candidatesError;
	const submitLabel =
		queue.length === 0
			? "Добавить"
			: submitting
				? "Добавление…"
				: `Добавить (${queue.length})`;

	return (
		<div
			className="academy-modal-backdrop academy-modal-backdrop--open"
			role="presentation"
			onMouseDown={event => {
				if (event.target === event.currentTarget && !submitting) onClose();
			}}
		>
			<div
				className="academy-modal"
				role="dialog"
				aria-modal="true"
				aria-labelledby="member-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="member-modal-title" tabIndex={-1} ref={titleRef}>
						Добавить спортсмена
					</h2>
					<button
						type="button"
						className="academy-modal__close"
						aria-label="Закрыть"
						disabled={submitting}
						onClick={onClose}
					>
						×
					</button>
				</header>
				<DesignForm id="memberAddForm" onSubmit={handleSubmit}>
					<p className="academy-modal__section-lead">
						Найдите спортсменов и нажмите на строку в списке — они попадут в очередь на
						добавление. Повторный клик убирает из очереди. Уже в группе не показываются.
					</p>
					{bannerError ? (
						<p className="academy-alert academy-alert--error academy-modal__banner-error" role="alert">
							{bannerError}
						</p>
					) : null}
					<TextField
						useDesignKit
						id={SEARCH_INPUT_ID}
						name="group_member_add_search"
						label="Поиск"
						type="search"
						autoComplete="off"
						maxLength={MEMBER_SEARCH_Q_MAX_LEN}
						placeholder="Фамилия, имя или телефон"
						aria-label="Поиск спортсмена"
						role="combobox"
						aria-expanded={dropdownOpen}
						aria-controls={showPick ? MEMBER_ADD_LISTBOX_ID : undefined}
						aria-autocomplete="list"
						value={searchInput}
						error={fieldError ?? undefined}
						invalid={Boolean(fieldError)}
						attachedPanelClassName="groups-detail__member-combobox"
						attachedPanelOpen={dropdownOpen}
						attachedPanel={
							showPick ? (
								<div
									className="groups-detail__member-pick"
									ref={pickRef}
									onMouseDown={event => event.preventDefault()}
								>
									<ul
										id={MEMBER_ADD_LISTBOX_ID}
										className="groups-detail__member-results"
										role="listbox"
										aria-label={listboxLabel}
										aria-multiselectable
										aria-busy={listLoading && !inSearchMode ? true : undefined}
									>
										{listLoading ? (
											<li role="presentation">
												<span
													className="groups-detail__member-results-empty"
													role="status"
													aria-live="polite"
												>
													Поиск…
												</span>
											</li>
										) : null}
										{candidatesError ? (
											<li role="presentation">
												<p
													className="academy-alert academy-alert--error groups-detail__member-results-empty"
													role="alert"
												>
													{candidatesError}
												</p>
											</li>
										) : null}
										{!listLoading && !candidatesError && results.length === 0 ? (
											<li role="presentation">
												<span
													className="groups-detail__member-results-empty"
													role="status"
													aria-live="polite"
												>
													{inSearchMode ? "Никого не найдено" : "Нет доступных спортсменов"}
												</span>
											</li>
										) : null}
										{!listLoading
											? results.map(athlete => {
													const line = formatGroupMemberName(
														athlete.first_name,
														athlete.last_name,
														athlete.patronymic
													);
													const status = activityStatusLabel(athlete.activity_status);
													const queued = queueIds.has(athlete.id);
													return (
														<li key={athlete.id} role="presentation">
															<button
																type="button"
																role="option"
																aria-selected={queued}
																className={
																	queued
																		? "groups-detail__member-results-option--queued"
																		: undefined
																}
																onClick={() => toggleQueueAthlete(athlete)}
															>
																<span>{line}</span>
																<small>
																	{formatAthletePhoneDisplay(athlete.phone)} ·{" "}
																	{status.text.toLowerCase()}
																	{queued ? " · в очереди" : ""}
																</small>
															</button>
														</li>
													);
												})
											: null}
									</ul>
									{showLoadMore ? (
										<button
											type="button"
											className="btn groups-detail__member-results-more"
											disabled={loadMoreLoading || submitting}
											onClick={() => void loadRecent(results.length, true)}
										>
											Показать ещё
										</button>
									) : null}
								</div>
							) : null
						}
						onFocus={() => {
							cancelScheduledDropdownClose();
							setDropdownOpen(true);
							if (!debouncedQ && !recentHintShown) startRecentHint();
						}}
						onBlur={() => scheduleDropdownClose()}
						onChange={event => {
							setDropdownOpen(true);
							setSearchInput(trimToMax(event.target.value, MEMBER_SEARCH_Q_MAX_LEN));
							setCandidatesError(null);
							onClearErrors?.();
						}}
					/>
					{queue.length > 0 ? (
						<div
							className="groups-detail__member-queue"
							ref={queueRef}
							onMouseDown={event => event.preventDefault()}
						>
							<p className="groups-detail__member-queue-title" id="member-add-queue-label">
								К добавлению
							</p>
							<ul
								className="groups-detail__member-queue-list"
								aria-labelledby="member-add-queue-label"
							>
								{queue.map(athlete => {
									const line = formatGroupMemberName(
										athlete.first_name,
										athlete.last_name,
										athlete.patronymic
									);
									return (
										<li key={athlete.id}>
											<span>{line}</span>
											<button
												type="button"
												className="btn btn--link groups-detail__member-queue-remove"
												disabled={submitting}
												aria-label={`Убрать ${line} из очереди`}
												onClick={() => removeFromQueue(athlete.id)}
											>
												Убрать
											</button>
										</li>
									);
								})}
							</ul>
						</div>
					) : null}
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button
							type="submit"
							className="btn btn--gold"
							disabled={!canSubmit}
							aria-disabled={!canSubmit ? true : undefined}
						>
							{submitLabel}
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default GroupMemberAddModal;