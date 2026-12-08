import React, {ChangeEvent, FC} from "react";
import {Link} from "react-router-dom";
import {
	GROUP_AGE_LABEL_MAX_LEN,
	GROUP_NAME_MAX_LEN,
	GROUP_NOTE_MAX_LEN
} from "../../../api/constants/groupFieldLimits";
import TextField from "../common/text_field/TextField";
import TextAreaField from "../common/text_area_field/TextAreaField";
import {formatHallWithBranch} from "../../util/groupDisplay";
import CoachV1Response from "../../../api/models/coach/CoachV1Response";
import HallV1Response from "../../../api/models/hall/HallV1Response";
import {SpecializationSelectOption} from "../../../api/util/mergeCurrentSpecializationOption";
import GroupCoachesFields from "./GroupCoachesFields";
import {GroupCoachRowErrors, GroupFormField, GroupFormValues} from "./groupFormTypes";

export type GroupFormFieldsProps = {
	form: GroupFormValues;
	fieldError: (field: GroupFormField) => string | undefined;
	coachRowError: (index: number) => string | undefined;
	coachRowErrors?: GroupCoachRowErrors;
	onFieldChange: (key: keyof GroupFormValues, value: string) => void;
	onCoachIdsChange: (coachIds: string[]) => void;
	idPrefix?: string;
	sectionHeading?: "h2" | "h3";
	noteAsTextarea?: boolean;
	fieldsDisabled?: boolean;
	mode: "create" | "detail";
	coachOptions: CoachV1Response[];
	hallOptions?: HallV1Response[];
	specializationOptions: SpecializationSelectOption[];
	showSpecializationArchivedHint?: boolean;
	showSectionLead?: boolean;
};

const GroupFormFields: FC<GroupFormFieldsProps> = ({
	form,
	fieldError,
	coachRowError,
	coachRowErrors = {},
	onFieldChange,
	onCoachIdsChange,
	idPrefix = "group",
	sectionHeading = "h3",
	noteAsTextarea = false,
	fieldsDisabled = false,
	mode,
	coachOptions,
	hallOptions = [],
	specializationOptions,
	showSpecializationArchivedHint = false,
	showSectionLead = false
}) => {
	const SectionTitle = sectionHeading;
	const blockTitleId = `${idPrefix}-group-block-title`;
	const specsEmpty = specializationOptions.length === 0;

	const renderSelectField = (
		name: GroupFormField,
		label: string,
		value: string,
		required: boolean,
		options: {value: string; label: string; disabled?: boolean}[],
		placeholder: string
	) => {
		const id = `${idPrefix}-${name}`;
		const error = fieldError(name);
		const errorId = error ? `${id}-error` : undefined;
		return (
			<label className="academy-field" htmlFor={id}>
				<span
					className={[
						"academy-field__label",
						required ? "academy-field__label--required" : ""
					].filter(Boolean).join(" ")}
					id={`${id}-label`}
				>
					{label}
				</span>
				<select
					className="academy-field__control"
					id={id}
					name={name}
					autoComplete="off"
					value={value}
					required={required}
					disabled={fieldsDisabled || (name === "specialization_id" && specsEmpty)}
					aria-invalid={Boolean(error)}
					aria-labelledby={`${id}-label`}
					aria-describedby={errorId}
					onChange={(event: ChangeEvent<HTMLSelectElement>) => onFieldChange(name, event.target.value)}
				>
					<option value="" disabled={!value}>
						{placeholder}
					</option>
					{options.map(option => (
						<option key={option.value} value={option.value} disabled={option.disabled}>
							{option.label}
						</option>
					))}
				</select>
				{error ? (
					<p className="academy-field__error" id={errorId} role="alert">
						{error}
					</p>
				) : null}
			</label>
		);
	};

	const hallSelectOptions = hallOptions.map(hall => ({
		value: String(hall.id),
		label: formatHallWithBranch({
			id: hall.id,
			name: hall.name,
			branch_name: hall.branch_name,
			activity_status: hall.activity_status
		})
	}));

	return (
		<div className="academy-modal__sections">
			{showSectionLead ? (
				<span className="academy-modal__section-lead">
					На создании обязательны название, направление (специализация), минимум один активный
					тренер, активный зал и лимит мест. Расписание задаётся на карточке группы.
				</span>
			) : null}
			<section className="academy-modal__section" aria-labelledby={blockTitleId}>
				<SectionTitle className="academy-modal__section-title" id={blockTitleId}>
					Группа
				</SectionTitle>
				<div className="academy-modal__form-grid">
					<TextField
						useDesignKit
						showRequiredIndicator
						required
						id={`${idPrefix}-name`}
						name="name"
						label="Название"
						autoComplete="off"
						maxLength={GROUP_NAME_MAX_LEN}
						placeholder={mode === "create" ? "Кикбоксинг · начинающие" : undefined}
						value={form.name}
						error={fieldError("name")}
						invalid={Boolean(fieldError("name"))}
						readOnly={fieldsDisabled}
						onChange={event => onFieldChange("name", event.target.value)}
					/>
					<GroupCoachesFields
						idPrefix={idPrefix}
						mode={mode}
						coachIds={form.coach_ids}
						coachOptions={coachOptions}
						coachRowError={coachRowError}
						blockInvalid={Object.keys(coachRowErrors).length > 0}
						disabled={fieldsDisabled}
						onCoachIdsChange={onCoachIdsChange}
					/>
					{mode === "create" ? (
						renderSelectField(
							"hall_id",
							"Зал",
							form.hall_id,
							true,
							hallSelectOptions,
							"Выберите зал"
						)
					) : (
						<label className="academy-field" htmlFor={`${idPrefix}-hall`}>
							<span className="academy-field__label" id={`${idPrefix}-hall-label`}>
								Зал
							</span>
							<input
								className="academy-field__control"
								id={`${idPrefix}-hall`}
								name="hall_display"
								autoComplete="off"
								value={form.hall_display}
								readOnly
								tabIndex={-1}
								aria-readonly="true"
								title="Зал нельзя сменить после создания группы"
								aria-labelledby={`${idPrefix}-hall-label`}
								aria-describedby={`${idPrefix}-hall-hint`}
								onChange={() => undefined}
							/>
							<p className="academy-field__hint" id={`${idPrefix}-hall-hint`}>
								После создания группы зал не меняется. Смена площадки — новая группа.
							</p>
						</label>
					)}
					<div>
						{renderSelectField(
							"specialization_id",
							"Направление",
							form.specialization_id,
							true,
							specializationOptions,
							"Выберите специализацию"
						)}
						{mode === "create" && specsEmpty ? (
							<p className="academy-field__hint">
								<Link className="btn btn--link" to="/specializations" onClick={event => event.stopPropagation()}>
									Добавьте специализацию
								</Link>{" "}
								в справочнике, чтобы создать группу.
							</p>
						) : null}
						{showSpecializationArchivedHint ? (
							<p className="academy-field__hint">
								Текущее направление в архиве — остаётся выбранным; смена только на активную специализацию</p>
						) : null}
					</div>
					<TextField
						useDesignKit
						id={`${idPrefix}-age`}
						name="age_label"
						label="Возраст"
						maxLength={GROUP_AGE_LABEL_MAX_LEN}
						placeholder={mode === "create" ? "7–10 лет" : undefined}
						value={form.age_label}
						error={fieldError("age_label")}
						invalid={Boolean(fieldError("age_label"))}
						readOnly={fieldsDisabled}
						onChange={event => onFieldChange("age_label", event.target.value)}
					/>
				</div>
			</section>
			{noteAsTextarea ? (
				<TextAreaField
					useDesignKit
					fullWidth
					id={`${idPrefix}-note`}
					name="note"
					label="Примечание"
					rows={mode === "create" ? 3 : 4}
					maxLength={GROUP_NOTE_MAX_LEN}
					placeholder="Дополнительная информация о группе"
					value={form.note}
					error={fieldError("note")}
					invalid={Boolean(fieldError("note"))}
					readOnly={fieldsDisabled}
					onChange={event => onFieldChange("note", event.target.value)}
				/>
			) : (
				<TextAreaField
					useDesignKit
					fullWidth
					id={`${idPrefix}-note`}
					name="note"
					label="Примечание"
					rows={3}
					maxLength={GROUP_NOTE_MAX_LEN}
					placeholder="Дополнительная информация о группе"
					value={form.note}
					error={fieldError("note")}
					invalid={Boolean(fieldError("note"))}
					readOnly={fieldsDisabled}
					onChange={event => onFieldChange("note", event.target.value)}
				/>
			)}
		</div>
	);
};

export default GroupFormFields;