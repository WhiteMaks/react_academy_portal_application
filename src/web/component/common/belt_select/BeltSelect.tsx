import React, {FC, useCallback, useEffect, useId, useRef, useState} from "react";
import {
	getKyokushinQualification,
	KYOKUSHIN_QUALIFICATION_PLACEHOLDER,
	KYOKUSHIN_QUALIFICATIONS
} from "../../../../api/constants/kyokushinQualifications";

export type BeltSelectProps = {
	id: string;
	label: string;
	hint?: string;
	value: string;
	onChange: (code: string) => void;
	disabled?: boolean;
	invalid?: boolean;
	error?: string;
};

function BeltSwatch({belt}: {belt: string}) {
	return <span className={`belt-select__swatch belt-select__swatch--${belt}`} aria-hidden="true" />;
}

const LISTBOX_LABEL = "Квалификация киокусинкай";

const BeltSelect: FC<BeltSelectProps> = ({
	id,
	label,
	hint,
	value,
	onChange,
	disabled = false,
	invalid = false,
	error
}) => {
	const labelId = `${id}-label`;
	const hintId = hint ? `${id}-hint` : undefined;
	const errorId = error ? `${id}-error` : undefined;
	const listId = useId();
	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const [highlightIndex, setHighlightIndex] = useState(-1);

	const optionCount = KYOKUSHIN_QUALIFICATIONS.length + 1;
	const selected = value ? getKyokushinQualification(value) : undefined;

	const setOpenState = useCallback(
		(next: boolean) => {
			if (disabled) return;
			setOpen(next);
			if (!next) {
				setHighlightIndex(-1);
				const host = rootRef.current?.closest(".academy-modal__section");
				host?.classList.remove("belt-select-dropdown-host--open");
			} else {
				const host = rootRef.current?.closest(".academy-modal__section");
				host?.classList.add("belt-select-dropdown-host--open");
			}
		},
		[disabled]
	);

	useEffect(() => {
		if (!open) return;
		const onDocClick = (event: MouseEvent) => {
			if (!rootRef.current?.contains(event.target as Node)) {
				setOpenState(false);
			}
		};
		document.addEventListener("mousedown", onDocClick);
		return () => document.removeEventListener("mousedown", onDocClick);
	}, [open, setOpenState]);

	useEffect(() => {
		const root = rootRef.current;
		return () => {
			const host = root?.closest(".academy-modal__section");
			host?.classList.remove("belt-select-dropdown-host--open");
		};
	}, []);

	const selectCode = useCallback(
		(code: string) => {
			onChange(code);
			setOpenState(false);
			triggerRef.current?.focus();
		},
		[onChange, setOpenState]
	);

	const highlightedOptionId =
		highlightIndex >= 0 ? `${id}-option-${highlightIndex}` : undefined;

	const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
		if (disabled) return;
		if (
			event.key === "ArrowDown" ||
			event.key === "ArrowUp" ||
			event.key === "Enter" ||
			event.key === "Escape"
		) {
			event.preventDefault();
		}
		if (event.key === "Escape") {
			setOpenState(false);
			return;
		}
		if (event.key === "Enter") {
			if (!open) {
				setOpenState(true);
				return;
			}
			if (highlightIndex === 0) {
				selectCode("");
				return;
			}
			if (highlightIndex > 0) {
				const entry = KYOKUSHIN_QUALIFICATIONS[highlightIndex - 1];
				if (entry) selectCode(entry.code);
			}
			return;
		}
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			if (!open) setOpenState(true);
			setHighlightIndex(prev => {
				if (event.key === "ArrowDown") {
					return prev < optionCount - 1 ? prev + 1 : 0;
				}
				return prev > 0 ? prev - 1 : optionCount - 1;
			});
		}
	};

	const ariaDescribedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

	return (
		<div className="academy-field">
			<span className="academy-field__label" id={labelId}>
				{label}
			</span>
			<div
				ref={rootRef}
				className={["belt-select", open ? "is-open" : ""].filter(Boolean).join(" ")}
			>
				<input type="hidden" name="kyokushin_qualification_code" value={value} />
				<button
					ref={triggerRef}
					type="button"
					id={id}
					className="belt-select__trigger"
					role="combobox"
					aria-expanded={open}
					aria-haspopup="listbox"
					aria-controls={listId}
					aria-labelledby={labelId}
					aria-describedby={ariaDescribedBy}
					aria-invalid={invalid || Boolean(error)}
					aria-activedescendant={highlightedOptionId}
					disabled={disabled}
					onClick={() => setOpenState(!open)}
					onKeyDown={onTriggerKeyDown}
				>
					<span className="belt-select__trigger-main">
						{selected ? (
							<>
								<BeltSwatch belt={selected.beltSwatch} />
								<span className="belt-select__value">{selected.label}</span>
							</>
						) : (
							<span className="belt-select__value belt-select__value--placeholder">
								{KYOKUSHIN_QUALIFICATION_PLACEHOLDER}
							</span>
						)}
					</span>
					<span className="belt-select__chevron" aria-hidden="true" />
				</button>
				<ul
					id={listId}
					className="belt-select__list"
					role="listbox"
					aria-label={LISTBOX_LABEL}
					hidden={!open}
				>
					<li role="presentation">
						<button
							type="button"
							id={`${id}-option-0`}
							role="option"
							className={[
								"belt-select__option",
								"belt-select__option--clear",
								highlightIndex === 0 ? "is-highlighted" : ""
							]
								.filter(Boolean)
								.join(" ")}
							aria-selected={!value}
							onClick={() => selectCode("")}
						>
							<span className="belt-select__option-label">{KYOKUSHIN_QUALIFICATION_PLACEHOLDER}</span>
						</button>
					</li>
					{KYOKUSHIN_QUALIFICATIONS.map((entry, index) => {
						const optionIndex = index + 1;
						return (
							<li key={entry.code} role="presentation">
								<button
									type="button"
									id={`${id}-option-${optionIndex}`}
									role="option"
									className={[
										"belt-select__option",
										highlightIndex === optionIndex ? "is-highlighted" : ""
									]
										.filter(Boolean)
										.join(" ")}
									aria-selected={value === entry.code}
									onClick={() => selectCode(entry.code)}
								>
									<BeltSwatch belt={entry.beltSwatch} />
									<span className="belt-select__option-label">{entry.label}</span>
								</button>
							</li>
						);
					})}
				</ul>
			</div>
			{hint ? (
				<p className="academy-field__hint" id={hintId}>
					{hint}
				</p>
			) : null}
			{error ? (
				<p id={errorId} className="academy-field__error" role="alert">
					{error}
				</p>
			) : null}
		</div>
	);
};

export default BeltSelect;