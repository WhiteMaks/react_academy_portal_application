import React, {FC, FormEvent, useCallback, useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import AcademyPortalService from "../../../api/AcademyPortalService";
import AthleteV1Response from "../../../api/models/athlete/AthleteV1Response";
import {
	LINKED_ATHLETE_RECENT_CANDIDATES_PAGE_SIZE,
	LINKED_ATHLETE_SEARCH_Q_MAX_LEN,
	LINKED_ATHLETE_SEARCH_RESULT_LIMIT
} from "../../../api/constants/linkedAthleteFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import SearchListComboboxField, {
	SEARCH_LIST_COMBOBOX_LINKED_ATHLETE_STYLES
} from "../common/search_list_combobox/SearchListComboboxField";
import {activityStatusLabel, formatAthletePhoneDisplay, formatPersonName} from "../../util/athleteDisplay";

export type LinkedAthleteAddModalProps = {
	open: boolean;
	athleteId: string;
	submitting: boolean;
	bannerError?: string | null;
	onClose: () => void;
	onSubmit: (linkedAthleteId: number) => Promise<void>;
	onClearErrors?: () => void;
};

const SEARCH_INPUT_ID = "linked-add-search";
const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const LinkedAthleteAddModal: FC<LinkedAthleteAddModalProps> = ({
	open,
	athleteId,
	submitting,
	bannerError,
	onClose,
	onSubmit,
	onClearErrors
}) => {
	const [selectedId, setSelectedId] = useState("");
	const [selectedAthlete, setSelectedAthlete] = useState<AthleteV1Response | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);
	const [pickerResetKey, setPickerResetKey] = useState(0);

	const fetchCandidates = useCallback(
		async (q: string, offset: number) => {
			const trimmed = q.trim();
			const limit = trimmed
				? LINKED_ATHLETE_SEARCH_RESULT_LIMIT
				: LINKED_ATHLETE_RECENT_CANDIDATES_PAGE_SIZE;
			const payload = await AcademyPortalService.getInstance().getAthleteLinkedPeerCandidatesV1(athleteId, {
				q: trimmed || undefined,
				limit,
				offset
			});
			return {items: payload.athletes, total: payload.total};
		},
		[athleteId]
	);

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setSelectedId("");
			setSelectedAthlete(null);
			setPickerResetKey(key => key + 1);
			onClearErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, onClearErrors]);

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
		if (submitting || !selectedAthlete) return;
		void onSubmit(selectedAthlete.id);
	};

	const submitDisabled = submitting || !selectedAthlete;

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
						При фокусе в поле показываются последние добавленные спортсмены; можно искать по ФИО и
						телефону. Текущий спортсмен, уже связанные и неактивные не показываются.
					</p>
					{bannerError ? (
						<p className="academy-alert academy-alert--error academy-modal__banner-error" role="alert">
							{bannerError}
						</p>
					) : null}
					<SearchListComboboxField<AthleteV1Response>
						key={pickerResetKey}
						clearSelectionOnSearchInput
						id={SEARCH_INPUT_ID}
						name="q"
						label="Поиск"
						placeholder="Фамилия, имя или телефон"
						inputAriaLabel="Поиск спортсмена для связи"
						searchMaxLength={LINKED_ATHLETE_SEARCH_Q_MAX_LEN}
						panelStyles={SEARCH_LIST_COMBOBOX_LINKED_ATHLETE_STYLES}
						disabled={submitting}
						value={selectedId}
						listboxAriaLabel={({inSearchMode}) =>
							inSearchMode ? "Результаты поиска" : "Недавние кандидаты"
						}
						loadingMessage={({inSearchMode}) => (inSearchMode ? "Поиск…" : "Загрузка…")}
						emptySearchMessage="Никого не найдено"
						emptyListMessage="Нет доступных спортсменов"
						fetchPage={fetchCandidates}
						getItemId={item => item.id}
						getItemLabel={item =>
							formatPersonName(item.first_name, item.last_name, item.patronymic)
						}
						renderItemMeta={item => {
							const status = activityStatusLabel(item.activity_status);
							return (
								<>
									{formatAthletePhoneDisplay(item.phone)} · {status.text.toLowerCase()}
								</>
							);
						}}
						onChange={(id, item) => {
							setSelectedId(id);
							setSelectedAthlete(item ?? null);
							onClearErrors?.();
						}}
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