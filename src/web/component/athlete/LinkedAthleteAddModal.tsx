import React, {FC, FormEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {createPortal} from "react-dom";
import AcademyPortalService from "../../../api/AcademyPortalService";
import AthleteV1Response from "../../../api/models/athlete/AthleteV1Response";
import {
	LINKED_ATHLETE_SEARCH_Q_MAX_LEN,
	LINKED_ATHLETE_SEARCH_RESULT_LIMIT
} from "../../../api/constants/linkedAthleteFieldLimits";
import {trimToMax} from "../../../api/constants/groupFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import TextField from "../common/text_field/TextField";
import {activityStatusLabel, formatAthletePhoneDisplay, formatPersonName} from "../../util/athleteDisplay";

export type LinkedAthleteAddModalProps = {
	open: boolean;
	athleteId: string;
	excludeAthleteIds: ReadonlySet<number>;
	submitting: boolean;
	bannerError?: string | null;
	onClose: () => void;
	onSubmit: (linkedAthleteId: number) => Promise<void>;
	onClearErrors?: () => void;
};

const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_INPUT_ID = "linked-add-search";
const LINKED_ADD_LISTBOX_ID = "linked-add-listbox";
const CANDIDATES_LOAD_ERROR =
	"Не удалось загрузить список. Проверьте соединение и попробуйте снова.";
const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const LinkedAthleteAddModal: FC<LinkedAthleteAddModalProps> = ({
	open,
	athleteId,
	excludeAthleteIds,
	submitting,
	bannerError,
	onClose,
	onSubmit,
	onClearErrors
}) => {
	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [results, setResults] = useState<AthleteV1Response[]>([]);
	const [searchLoading, setSearchLoading] = useState(false);
	const [candidatesError, setCandidatesError] = useState<string | null>(null);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const [selected, setSelected] = useState<AthleteV1Response | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const pickRef = useRef<HTMLDivElement>(null);
	const blurCloseTimerRef = useRef<number | null>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);
	const fetchSeqRef = useRef(0);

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
			setDropdownOpen(false);
		}, 0);
	}, [cancelScheduledDropdownClose]);

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setSearchInput("");
			setDebouncedQ("");
			setResults([]);
			setCandidatesError(null);
			setDropdownOpen(false);
			setSelected(null);
			fetchSeqRef.current += 1;
			onClearErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, onClearErrors]);

	useEffect(() => cancelScheduledDropdownClose, [cancelScheduledDropdownClose]);

	useEffect(() => {
		if (!open) return;
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [open, searchInput]);

	useEffect(() => {
		if (!open) return;
		if (!debouncedQ) {
			setResults([]);
			setSearchLoading(false);
			setCandidatesError(null);
			return;
		}
		const seq = ++fetchSeqRef.current;
		setCandidatesError(null);
		setSearchLoading(true);
		void AcademyPortalService.getInstance()
			.getAthletesV1({q: debouncedQ, limit: LINKED_ATHLETE_SEARCH_RESULT_LIMIT, offset: 0})
			.then(payload => {
				if (seq !== fetchSeqRef.current) return;
				const filtered = payload.athletes.filter(
					athlete =>
						athlete.activity_status === "active" &&
						!excludeAthleteIds.has(athlete.id) &&
						String(athlete.id) !== athleteId
				);
				setResults(filtered);
				setCandidatesError(null);
			})
			.catch(() => {
				if (seq !== fetchSeqRef.current) return;
				setResults([]);
				setCandidatesError(CANDIDATES_LOAD_ERROR);
			})
			.finally(() => {
				if (seq === fetchSeqRef.current) setSearchLoading(false);
			});
		return () => {
			fetchSeqRef.current += 1;
		};
	}, [athleteId, debouncedQ, excludeAthleteIds, open]);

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

	const showPick = dropdownOpen && debouncedQ.length > 0;
	const listLoading = searchLoading && debouncedQ.length > 0;

	const selectAthlete = useCallback(
		(athlete: AthleteV1Response) => {
			cancelScheduledDropdownClose();
			setSelected(athlete);
			setSearchInput(
				formatPersonName(athlete.first_name, athlete.last_name, athlete.patronymic)
			);
			setDropdownOpen(false);
			onClearErrors?.();
		},
		[cancelScheduledDropdownClose, onClearErrors]
	);

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || !selected) return;
		void onSubmit(selected.id);
	};

	const submitDisabled = submitting || !selected;

	const listboxLabel = useMemo(() => "Результаты поиска", []);

	if (!open) return null;

	return createPortal(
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
				aria-labelledby="linked-athlete-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="linked-athlete-modal-title" tabIndex={-1} ref={titleRef}>
						Добавить связь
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
				<DesignForm id="linkedAthleteAddForm" onSubmit={handleSubmit}>
					<p className="academy-modal__section-lead">
						Поиск по ФИО и телефону среди активных спортсменов. Текущий спортсмен и уже связанные не
						показываются. Нового спортсмена здесь создать нельзя.
					</p>
					{bannerError ? (
						<p className="academy-alert academy-alert--error academy-modal__banner-error" role="alert">
							{bannerError}
						</p>
					) : null}
					<TextField
							useDesignKit
							id={SEARCH_INPUT_ID}
							name="q"
							label="Поиск"
							type="search"
							autoComplete="off"
							maxLength={LINKED_ATHLETE_SEARCH_Q_MAX_LEN}
							placeholder="Фамилия, имя или телефон"
							aria-label="Поиск спортсмена для связи"
							role="combobox"
							aria-expanded={dropdownOpen}
							aria-controls={showPick ? LINKED_ADD_LISTBOX_ID : undefined}
							aria-autocomplete="list"
							value={searchInput}
							onChange={event => {
								const next = trimToMax(event.target.value, LINKED_ATHLETE_SEARCH_Q_MAX_LEN);
								setSearchInput(next);
								setSelected(null);
								onClearErrors?.();
							}}
							onFocus={() => {
								cancelScheduledDropdownClose();
								setDropdownOpen(true);
							}}
							onBlur={() => scheduleDropdownClose()}
							attachedPanelClassName="athletes-detail__linked-combobox"
							attachedPanelOpen={dropdownOpen}
							attachedPanel={
								showPick ? (
									<div
										className="athletes-detail__linked-pick"
										ref={pickRef}
										onMouseDown={event => event.preventDefault()}
									>
										<ul
											id={LINKED_ADD_LISTBOX_ID}
											className="athletes-detail__linked-results"
											role="listbox"
											aria-label={listboxLabel}
											aria-busy={listLoading ? true : undefined}
										>
											{listLoading ? (
												<li role="presentation">
													<span
														className="athletes-detail__linked-results-empty"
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
														className="academy-alert academy-alert--error athletes-detail__linked-results-empty"
														role="alert"
													>
														{candidatesError}
													</p>
												</li>
											) : null}
											{!listLoading && !candidatesError && results.length === 0 ? (
												<li role="presentation">
													<span
														className="athletes-detail__linked-results-empty"
														role="status"
														aria-live="polite"
													>
														Никого не найдено
													</span>
												</li>
											) : null}
											{!listLoading
												? results.map(athlete => {
													const name = formatPersonName(
														athlete.first_name,
														athlete.last_name,
														athlete.patronymic
													);
													const status = activityStatusLabel(athlete.activity_status);
													const phone = formatAthletePhoneDisplay(athlete.phone);
													const isSelected = selected?.id === athlete.id;
													return (
														<li key={athlete.id} role="presentation">
															<button
																type="button"
																role="option"
																aria-selected={isSelected}
																onClick={() => selectAthlete(athlete)}
															>
																<span>{name}</span>
																<small>
																	{phone} · {status.text.toLowerCase()}
																</small>
															</button>
														</li>
													);
												})
												: null}
										</ul>
									</div>
								) : undefined
							}
						/>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button
							type="submit"
							className="btn btn--primary"
							disabled={submitDisabled}
							aria-disabled={submitDisabled ? true : undefined}
						>
							{submitting ? "Добавление…" : "Добавить"}
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>,
		document.body
	);
};

export default LinkedAthleteAddModal;