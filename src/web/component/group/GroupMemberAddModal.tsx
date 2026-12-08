import React, {FC, FormEvent, useEffect, useMemo, useRef, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import AthleteV1Response from "../../../api/models/athlete/AthleteV1Response";
import {MEMBER_SEARCH_Q_MAX_LEN, trimToMax} from "../../../api/constants/groupFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import TextField from "../common/text_field/TextField";
import {activityStatusLabel, formatAthletePhoneDisplay} from "../../util/athleteDisplay";
import {formatGroupMemberName} from "../../util/groupDisplay";

export type GroupMemberAddModalProps = {
	open: boolean;
	submitting: boolean;
	bannerError?: string | null;
	fieldError?: string | null;
	excludeAthleteIds: number[];
	onClose: () => void;
	onSubmit: (athleteId: number) => void;
	onClearErrors?: () => void;
};

const SEARCH_DEBOUNCE_MS = 300;
const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const GroupMemberAddModal: FC<GroupMemberAddModalProps> = ({
	open,
	submitting,
	bannerError,
	fieldError,
	excludeAthleteIds,
	onClose,
	onSubmit,
	onClearErrors
}) => {
	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [results, setResults] = useState<AthleteV1Response[]>([]);
	const [searchLoading, setSearchLoading] = useState(false);
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);

	const excludeSet = useMemo(() => new Set(excludeAthleteIds), [excludeAthleteIds]);

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setSearchInput("");
			setDebouncedQ("");
			setResults([]);
			setSelectedId(null);
			onClearErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, onClearErrors]);

	useEffect(() => {
		if (!open) return;
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [open, searchInput]);

	useEffect(() => {
		if (!open) return;
		let cancelled = false;
		if (!debouncedQ) {
			setResults([]);
			setSearchLoading(false);
			return;
		}
		setSearchLoading(true);
		void AcademyPortalService.getInstance()
			.getAthletesV1({q: debouncedQ, limit: 20, offset: 0})
			.then(payload => {
				if (cancelled) return;
				const filtered = payload.athletes.filter(
					athlete =>
						athlete.activity_status === "active" &&
						!excludeSet.has(athlete.id)
				);
				setResults(filtered);
			})
			.catch(() => {
				if (!cancelled) setResults([]);
			})
			.finally(() => {
				if (!cancelled) setSearchLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [debouncedQ, excludeSet, open]);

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
		if (submitting || selectedId === null) return;
		onSubmit(selectedId);
	};

	if (!open) return null;

	const canSubmit = selectedId !== null && !submitting;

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
						Поиск по ФИО и телефону среди неархивных спортсменов. Уже состоящие в группе не
						показываются.
					</p>
					{bannerError ? (
						<p className="academy-alert academy-alert--error academy-modal__banner-error" role="alert">
							{bannerError}
						</p>
					) : null}
					<TextField
						useDesignKit
						id="member-add-search"
						name="group_member_add_search"
						label="Поиск"
						type="search"
						autoComplete="off"
						maxLength={MEMBER_SEARCH_Q_MAX_LEN}
						placeholder="Фамилия, имя или телефон"
						aria-label="Поиск спортсмена"
						value={searchInput}
						error={fieldError ?? undefined}
						invalid={Boolean(fieldError)}
						onChange={event => {
							setSearchInput(trimToMax(event.target.value, MEMBER_SEARCH_Q_MAX_LEN));
							setSelectedId(null);
							onClearErrors?.();
						}}
					/>
					{debouncedQ ? (
						<ul className="groups-detail__member-results" role="listbox" aria-label="Результаты поиска">
							{searchLoading ? (
								<li role="presentation">
									<span className="groups-detail__member-results-empty">Поиск…</span>
								</li>
							) : null}
							{!searchLoading && results.length === 0 ? (
								<li role="presentation">
									<span className="groups-detail__member-results-empty">Никого не найдено</span>
								</li>
							) : null}
							{results.map(athlete => {
								const line = formatGroupMemberName(
									athlete.first_name,
									athlete.last_name,
									athlete.patronymic
								);
								const status = activityStatusLabel(athlete.activity_status);
								const selected = selectedId === athlete.id;
								return (
									<li key={athlete.id} role="presentation">
										<button
											type="button"
											role="option"
											aria-selected={selected}
											onClick={() => {
												setSelectedId(athlete.id);
												onClearErrors?.();
											}}
										>
											<span>{line}</span>
											<small>
												{formatAthletePhoneDisplay(athlete.phone)} · {status.text.toLowerCase()}
											</small>
										</button>
									</li>
								);
							})}
						</ul>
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
							{submitting ? "Добавление…" : "Добавить"}
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default GroupMemberAddModal;