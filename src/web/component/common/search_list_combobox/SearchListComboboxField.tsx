import React, {FC, ReactNode, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {trimToMax} from "../../../../api/constants/groupFieldLimits";
import TextField from "../text_field/TextField";

const SEARCH_DEBOUNCE_MS = 300;
const LOAD_ERROR = "Не удалось загрузить список. Проверьте соединение и попробуйте снова.";

export type SearchListComboboxFieldProps<T> = {
	id: string;
	name?: string;
	label: string;
	value: string;
	onChange: (value: string, item?: T) => void;
	disabled?: boolean;
	error?: string;
	required?: boolean;
	showRequiredIndicator?: boolean;
	placeholder?: string;
	searchMaxLength: number;
	listboxAriaLabel: string;
	emptySearchMessage?: string;
	emptyListMessage?: string;
	/** Класс на инпут (например `academy-field__control--toolbar`) */
	controlClassName?: string;
	fieldClassName?: string;
	allowClear?: boolean;
	clearOptionLabel?: string;
	fetchPage: (q: string, offset: number) => Promise<{items: T[]; total: number}>;
	getItemId: (item: T) => number;
	getItemLabel: (item: T) => string;
	getLabelForValue?: (value: string) => string | undefined;
	renderItemMeta?: (item: T) => ReactNode;
};

function SearchListComboboxField<T>({
	id,
	name,
	label,
	value,
	onChange,
	disabled = false,
	error,
	required = false,
	showRequiredIndicator = false,
	placeholder = "Начните вводить для поиска",
	searchMaxLength,
	listboxAriaLabel,
	emptySearchMessage = "Ничего не найдено",
	emptyListMessage = "Список пуст",
	controlClassName,
	fieldClassName,
	allowClear = false,
	clearOptionLabel = "Сбросить",
	fetchPage,
	getItemId,
	getItemLabel,
	getLabelForValue,
	renderItemMeta
}: SearchListComboboxFieldProps<T>): ReturnType<FC> {
	const listboxId = `${id}-listbox`;
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [results, setResults] = useState<T[]>([]);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(false);
	const [loadMoreLoading, setLoadMoreLoading] = useState(false);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [pickedLabels, setPickedLabels] = useState<Record<string, string>>({});
	const pickRef = useRef<HTMLDivElement>(null);
	const blurCloseTimerRef = useRef<number | null>(null);
	const fetchSeqRef = useRef(0);
	const [isEditing, setIsEditing] = useState(false);

	const resolvedLabel = useMemo(() => {
		if (!value) return "";
		return pickedLabels[value] ?? getLabelForValue?.(value) ?? "";
	}, [getLabelForValue, pickedLabels, value]);

	const displayValue = isEditing || dropdownOpen ? searchInput : resolvedLabel;

	const cancelScheduledClose = useCallback(() => {
		if (blurCloseTimerRef.current !== null) {
			window.clearTimeout(blurCloseTimerRef.current);
			blurCloseTimerRef.current = null;
		}
	}, []);

	const scheduleClose = useCallback(() => {
		cancelScheduledClose();
		blurCloseTimerRef.current = window.setTimeout(() => {
			blurCloseTimerRef.current = null;
			const active = document.activeElement;
			if (active?.id === id) return;
			if (active && pickRef.current?.contains(active)) return;
			setIsEditing(false);
			setSearchInput("");
			setDropdownOpen(false);
		}, 0);
	}, [cancelScheduledClose, id]);

	useEffect(() => cancelScheduledClose, [cancelScheduledClose]);

	useEffect(() => {
		if (!dropdownOpen) return;
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [dropdownOpen, searchInput]);

	const runFetch = useCallback(
		async (q: string, offset: number, append: boolean) => {
			const seq = ++fetchSeqRef.current;
			setLoadError(null);
			if (append) {
				setLoadMoreLoading(true);
			} else {
				setLoading(true);
			}
			try {
				const page = await fetchPage(q, offset);
				if (seq !== fetchSeqRef.current) return;
				setTotal(page.total);
				setResults(prev => (append ? [...prev, ...page.items] : page.items));
			} catch {
				if (seq !== fetchSeqRef.current) return;
				if (!append) {
					setResults([]);
					setTotal(0);
					setLoadError(LOAD_ERROR);
				}
			} finally {
				if (seq === fetchSeqRef.current) {
					setLoading(false);
					setLoadMoreLoading(false);
				}
			}
		},
		[fetchPage]
	);

	useEffect(() => {
		if (!dropdownOpen) return;
		void runFetch(debouncedQ, 0, false);
	}, [debouncedQ, dropdownOpen, runFetch]);

	const showPick = dropdownOpen;
	const showLoadMore = results.length > 0 && results.length < total;
	const inSearchMode = debouncedQ.length > 0;

	const selectItem = (item: T) => {
		const itemId = String(getItemId(item));
		const itemLabel = getItemLabel(item);
		setPickedLabels(prev => ({...prev, [itemId]: itemLabel}));
		setIsEditing(false);
		setSearchInput("");
		setDropdownOpen(false);
		onChange(itemId, item);
	};

	const clearSelection = () => {
		setIsEditing(false);
		setSearchInput("");
		setDropdownOpen(false);
		onChange("");
	};

	const fieldNode = (
		<TextField
			useDesignKit
			id={id}
			name={name}
			label={label}
			type="search"
			autoComplete="off"
			maxLength={searchMaxLength}
			placeholder={value ? resolvedLabel || placeholder : placeholder}
			value={displayValue}
			error={error}
			invalid={Boolean(error)}
			required={required}
			showRequiredIndicator={showRequiredIndicator}
			disabled={disabled}
			role="combobox"
			aria-expanded={dropdownOpen}
			aria-controls={showPick ? listboxId : undefined}
			aria-autocomplete="list"
			controlClassName={controlClassName}
			fieldClassName={fieldClassName}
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
							id={listboxId}
							className="groups-detail__member-results"
							role="listbox"
							aria-label={listboxAriaLabel}
							aria-busy={loading ? true : undefined}
						>
							{allowClear && value ? (
								<li role="presentation">
									<button type="button" role="option" aria-selected={false} onClick={clearSelection}>
										<span>{clearOptionLabel}</span>
									</button>
								</li>
							) : null}
							{loading ? (
								<li role="presentation">
									<span className="groups-detail__member-results-empty" role="status" aria-live="polite">
										Поиск…
									</span>
								</li>
							) : null}
							{loadError ? (
								<li role="presentation">
									<p
										className="academy-alert academy-alert--error groups-detail__member-results-empty"
										role="alert"
									>
										{loadError}
									</p>
								</li>
							) : null}
							{!loading && !loadError && results.length === 0 ? (
								<li role="presentation">
									<span className="groups-detail__member-results-empty" role="status" aria-live="polite">
										{inSearchMode ? emptySearchMessage : emptyListMessage}
									</span>
								</li>
							) : null}
							{!loading
								? results.map(item => {
										const itemId = getItemId(item);
										const selected = value === String(itemId);
										return (
											<li key={itemId} role="presentation">
												<button
													type="button"
													role="option"
													aria-selected={selected}
													className={selected ? "groups-detail__member-results-option--queued" : undefined}
													onClick={() => selectItem(item)}
												>
													<span>{getItemLabel(item)}</span>
													{renderItemMeta ? <small>{renderItemMeta(item)}</small> : null}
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
								disabled={loadMoreLoading || disabled}
								onClick={() => void runFetch(debouncedQ, results.length, true)}
							>
								Показать ещё
							</button>
						) : null}
					</div>
				) : null
			}
			onFocus={() => {
				cancelScheduledClose();
				setIsEditing(true);
				setDropdownOpen(true);
				setSearchInput("");
			}}
			onBlur={() => scheduleClose()}
			onChange={event => {
				setIsEditing(true);
				setDropdownOpen(true);
				setSearchInput(trimToMax(event.target.value, searchMaxLength));
				setLoadError(null);
			}}
		/>
	);

	return fieldNode;
}

export default SearchListComboboxField;