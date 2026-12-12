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
	attachedPanel,
	attachedPanelOpen = false,
	attachedPanelClassName = "academy-field__combobox",
	autoComplete,
	...inputProps
}) => {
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
				className="academy-field__control"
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

		if (attachedPanel !== undefined) {
			return (
				<div className="academy-field">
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
			<label className="academy-field" htmlFor={id}>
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