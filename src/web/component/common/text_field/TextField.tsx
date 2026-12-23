import React, {ChangeEvent, FC, InputHTMLAttributes, ReactNode} from "react";
import {ADMIN_INPUT_AUTOCOMPLETE} from "../../../util/inputAutocomplete";
import style from "./TextField.module.css";

type NativeInputProps = Pick<InputHTMLAttributes<HTMLInputElement>,
	| "aria-autocomplete"
	| "aria-controls"
	| "aria-expanded"
	| "aria-label"
	| "autoComplete"
	| "disabled"
	| "inputMode"
	| "max"
	| "maxLength"
	| "min"
	| "minLength"
	| "name"
	| "onBlur"
	| "onFocus"
	| "pattern"
	| "placeholder"
	| "readOnly"
	| "required"
	| "role"
	| "step"
	| "type"
>;

interface TextFieldProps extends NativeInputProps {
	id: string;
	label: string;
	value: string;
	onChange: (event: ChangeEvent<HTMLInputElement>) => void;
	invalid?: boolean;
	error?: string;
	describedBy?: string;
	showRequiredIndicator?: boolean;
	/** Классы ui-kit как в design/pages (academy-field) */
	useDesignKit?: boolean;
	/** Доп. классы на input.academy-field__control */
	controlClassName?: string;
	/** Доп. классы на корневой .academy-field */
	fieldClassName?: string;
	/** Панель под инпутом (combobox); подпись поля остаётся снаружи обводки */
	attachedPanel?: ReactNode;
	attachedPanelOpen?: boolean;
	/** Базовый класс обёртки инпут+панель (модификатор --open при attachedPanelOpen) */
	attachedPanelClassName?: string;
}

const TextField: FC<TextFieldProps> = ({
	id,
	label,
	value,
	onChange,
	invalid = false,
	error,
	describedBy,
	required = false,
	showRequiredIndicator = false,
	useDesignKit = false,
	controlClassName,
	fieldClassName,
	attachedPanel,
	attachedPanelOpen = false,
	attachedPanelClassName = "academy-field__combobox",
	autoComplete,
	...inputProps
}) => {
	// Кастомная обёртка combobox — всегда одна и та же DOM-структура, иначе при первом showPick инпут перемонтируется и теряет фокус.
	const comboboxChrome = attachedPanelClassName !== "academy-field__combobox";
	const resolvedAutoComplete = autoComplete ?? (useDesignKit ? ADMIN_INPUT_AUTOCOMPLETE : ADMIN_INPUT_AUTOCOMPLETE);
	const errorId = error ? `${id}-error` : undefined;
	const ariaDescribedBy = [errorId, describedBy].filter(Boolean).join(" ") || undefined;

	if (useDesignKit) {
		const labelNode = (
			<span
				className={[
					"academy-field__label",
					showRequiredIndicator && required ? "academy-field__label--required" : ""
				].filter(Boolean).join(" ")}
				id={`${id}-label`}
			>
				{label}
			</span>
		);
		const control = (
			<input
				{...inputProps}
				className={["academy-field__control", controlClassName].filter(Boolean).join(" ")}
				id={id}
				autoComplete={resolvedAutoComplete}
				value={value}
				onChange={onChange}
				required={required}
				aria-invalid={invalid || Boolean(error)}
				aria-labelledby={`${id}-label`}
				aria-describedby={ariaDescribedBy}
			/>
		);

		const fieldRootClass = ["academy-field", fieldClassName].filter(Boolean).join(" ");

		if (comboboxChrome || attachedPanel !== undefined) {
			return (
				<div className={fieldRootClass}>
					{labelNode}
					<div
						className={[
							attachedPanelClassName,
							attachedPanelOpen ? `${attachedPanelClassName}--open` : ""
						]
							.filter(Boolean)
							.join(" ")}
					>
						{control}
						{attachedPanel}
					</div>
					{error && (
						<p id={errorId} className="academy-field__error" role="alert">
							{error}
						</p>
					)}
				</div>
			);
		}

		return (
			<label className={fieldRootClass} htmlFor={id}>
				{labelNode}
				{control}
				{error && (
					<p id={errorId} className="academy-field__error" role="alert">
						{error}
					</p>
				)}
			</label>
		);
	}

	return (
		<div className={style.field}>
			<label className={style.label} htmlFor={id}>
				{label}{showRequiredIndicator && required && <span aria-hidden="true"> *</span>}
			</label>
			<input
				{...inputProps}
				className={style.control}
				id={id}
				autoComplete={resolvedAutoComplete}
				value={value}
				onChange={onChange}
				required={required}
				aria-invalid={invalid || Boolean(error)}
				aria-describedby={ariaDescribedBy}
			/>
			{error && <p id={errorId} className={style.error} role="alert">{error}</p>}
		</div>
	);
};

export default TextField;