import React, {FC} from "react";
import SpecializationV1Response from "../../../api/models/specialization/SpecializationV1Response";

export type CoachSpecializationsFieldProps = {
	idPrefix: string;
	options: SpecializationV1Response[];
	selectedIds: number[];
	error?: string;
	disabled?: boolean;
	onToggle: (id: number, checked: boolean) => void;
};

const CoachSpecializationsField: FC<CoachSpecializationsFieldProps> = ({
	idPrefix,
	options,
	selectedIds,
	error,
	disabled = false,
	onToggle
}) => {
	const errorId = error ? `${idPrefix}-specializations-error` : undefined;
	return (
		<fieldset
			className="academy-field academy-field--full coaches-specializations"
			id={`${idPrefix}-specializations`}
			aria-invalid={Boolean(error)}
			aria-describedby={errorId}
			disabled={disabled}
		>
			<legend className="academy-field__label academy-field__label--required">Специализации</legend>
			<p className="academy-field__hint">Минимум одна активная специализация из справочника.</p>
			<div className="coaches-specializations__list">
				{options.map(option => {
					const checked = selectedIds.includes(option.id);
					return (
						<label key={option.id} className="coaches-specialization-option">
							<input
								type="checkbox"
								name="specialization_ids"
								value={option.id}
								checked={checked}
								disabled={disabled}
								onChange={event => onToggle(option.id, event.target.checked)}
							/>
							{option.name}
						</label>
					);
				})}
			</div>
			{error ? (
				<p className="academy-field__error" id={errorId} role="alert">
					{error}
				</p>
			) : null}
		</fieldset>
	);
};

export default CoachSpecializationsField;