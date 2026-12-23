import React, {FC, ClipboardEvent, KeyboardEvent, useLayoutEffect, useRef} from "react";
import {flushSync} from "react-dom";
import {ADMIN_INPUT_AUTOCOMPLETE} from "../../../util/inputAutocomplete";
import {
	cursorAfterDigitCount,
	editPhoneMask,
	formatRuFromNationalDigits,
	isRuPhoneFieldValue,
	maskPhoneInput,
	nationalDigitIndexFromCursor,
	parseRuNationalDigits,
	phoneFieldEditKey
} from "../../../util/phoneInput";

export type PhoneTextFieldProps = {
	id: string;
	name: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	maxLength?: number;
	placeholder?: string;
	error?: string;
	invalid?: boolean;
	readOnly?: boolean;
	required?: boolean;
	showRequiredIndicator?: boolean;
};

const PhoneTextField: FC<PhoneTextFieldProps> = ({
	id,
	name,
	label,
	value,
	onChange,
	maxLength = 36,
	placeholder,
	error,
	invalid = false,
	readOnly = false,
	required = false,
	showRequiredIndicator = false
}) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const pendingSelection = useRef<{start: number; end: number} | null>(null);
	const nationalRef = useRef(parseRuNationalDigits(value));
	const skipNextChangeRef = useRef(false);

	useLayoutEffect(() => {
		const parsed = parseRuNationalDigits(value);
		if (parsed !== nationalRef.current) {
			nationalRef.current = parsed;
		}
	}, [value]);

	useLayoutEffect(() => {
		const input = inputRef.current;
		const sel = pendingSelection.current;
		if (!input || !sel) return;
		input.setSelectionRange(sel.start, sel.end);
		pendingSelection.current = null;
	}, [value]);

	const applyNational = (national: string) => {
		nationalRef.current = national.slice(0, 10);
		const formatted = formatRuFromNationalDigits(nationalRef.current);
		const clamped = formatted.length <= maxLength ? formatted : formatted.slice(0, maxLength);
		const caretDigits = 1 + nationalRef.current.length;
		const sel = cursorAfterDigitCount(clamped, caretDigits);
		pendingSelection.current = {start: sel, end: sel};
		skipNextChangeRef.current = true;
		flushSync(() => onChange(clamped));
		const input = inputRef.current;
		if (input) {
			input.setSelectionRange(sel, sel);
		}
	};

	const handleBeforeInput = (event: React.FormEvent<HTMLInputElement>) => {
		if (readOnly || !isRuPhoneFieldValue(value)) return;
		const native = event.nativeEvent as InputEvent;
		const inputType = native.inputType;
		const data = native.data;

		if (inputType === "insertText" && data && /^\d$/.test(data)) {
			event.preventDefault();
			const input = event.currentTarget;
			const start = input.selectionStart ?? 0;
			const end = input.selectionEnd ?? 0;
			const national = nationalRef.current;
			const atEnd = start === end && start >= value.length;
			const insertAt =
				start === end
					? atEnd
						? national.length
						: nationalDigitIndexFromCursor(value, start)
					: Math.max(0, Math.min(national.length, nationalDigitIndexFromCursor(value, start)));
			const next = national.slice(0, insertAt) + data + national.slice(insertAt);
			if (next.length > 10) return;
			applyNational(next);
			return;
		}

		if (inputType === "deleteContentBackward") {
			const input = event.currentTarget;
			const start = input.selectionStart ?? 0;
			const end = input.selectionEnd ?? 0;
			if (start !== end) return;
			if (start > 0 && /\d/.test(value[start - 1] ?? "")) return;
			const removeAt = nationalDigitIndexFromCursor(value, start);
			if (removeAt <= 0) return;
			event.preventDefault();
			applyNational(
				nationalRef.current.slice(0, removeAt - 1) + nationalRef.current.slice(removeAt)
			);
		}
	};

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		if (skipNextChangeRef.current) {
			skipNextChangeRef.current = false;
			return;
		}
		const start = event.target.selectionStart ?? 0;
		const end = event.target.selectionEnd ?? 0;
		applyEdit(editPhoneMask(event.target.value, start, end, maxLength));
	};

	const applyEdit = (next: {value: string; selectionStart: number; selectionEnd: number}) => {
		nationalRef.current = parseRuNationalDigits(next.value);
		pendingSelection.current = {start: next.selectionStart, end: next.selectionEnd};
		onChange(next.value);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (readOnly) return;
		if (event.key !== "Backspace" && event.key !== "Delete") return;
		const input = event.currentTarget;
		const start = input.selectionStart ?? 0;
		const end = input.selectionEnd ?? 0;
		const edited = phoneFieldEditKey(value, start, end, event.key);
		if (!edited) return;
		event.preventDefault();
		applyEdit(edited);
	};

	const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
		if (readOnly) return;
		const text = event.clipboardData.getData("text").trim();
		const digits = text.replace(/\D/g, "");
		if (!digits.length && !text.startsWith("+")) return;
		event.preventDefault();
		if (!isRuPhoneFieldValue(text)) {
			const masked = maskPhoneInput(text, maxLength);
			applyEdit({
				value: masked,
				selectionStart: masked.length,
				selectionEnd: masked.length
			});
			return;
		}
		let national = digits;
		if (national.startsWith("8")) national = national.slice(1);
		else if (national.startsWith("7") && national.length > 10) national = national.slice(1);
		applyNational(national.slice(0, 10));
	};

	const errorId = error ? `${id}-error` : undefined;

	return (
		<label className="academy-field" htmlFor={id}>
			<span
				className={[
					"academy-field__label",
					showRequiredIndicator && required ? "academy-field__label--required" : ""
				]
					.filter(Boolean)
					.join(" ")}
				id={`${id}-label`}
			>
				{label}
			</span>
			<input
				ref={inputRef}
				className="academy-field__control"
				id={id}
				name={name}
				type="tel"
				inputMode="tel"
				autoComplete={ADMIN_INPUT_AUTOCOMPLETE}
				placeholder={placeholder}
				maxLength={maxLength}
				value={value}
				readOnly={readOnly}
				required={required}
				aria-invalid={invalid || Boolean(error)}
				aria-labelledby={`${id}-label`}
				aria-describedby={errorId}
				onBeforeInput={handleBeforeInput}
				onChange={handleChange}
				onKeyDown={handleKeyDown}
				onPaste={handlePaste}
			/>
			{error ? (
				<p id={errorId} className="academy-field__error" role="alert">
					{error}
				</p>
			) : null}
		</label>
	);
};

export default PhoneTextField;