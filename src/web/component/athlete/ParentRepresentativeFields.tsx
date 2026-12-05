import React, {FC} from "react";
import {
	ATHLETE_NAME_MAX_LEN,
	ATHLETE_PHONE_INPUT_MAX_LEN
} from "../../../api/constants/athleteFieldLimits";
import TextField from "../common/text_field/TextField";
import {AthleteFormField, AthleteFormValues} from "./athleteFormTypes";

export type ParentRepresentativeBlockId = "parent" | "parent2";

export type ParentRepresentativeFieldsProps = {
	block: ParentRepresentativeBlockId;
	form: AthleteFormValues;
	fieldError: (field: AthleteFormField) => string | undefined;
	onFieldChange: (key: keyof AthleteFormValues, value: string) => void;
	idPrefix: string;
	sectionHeading: "h2" | "h3";
	title: string;
	titleId: string;
	fieldsDisabled?: boolean;
};

const fieldKey = (
	block: ParentRepresentativeBlockId,
	suffix: "last_name" | "first_name" | "patronymic" | "birth_date" | "phone"
): keyof AthleteFormValues =>
	(block === "parent" ? `parent_${suffix}` : `parent2_${suffix}`) as keyof AthleteFormValues;

const ParentRepresentativeFields: FC<ParentRepresentativeFieldsProps> = ({
	block,
	form,
	fieldError,
	onFieldChange,
	idPrefix,
	sectionHeading,
	title,
	titleId,
	fieldsDisabled = false
}) => {
	const SectionTitle = sectionHeading;
	const lastNameKey = fieldKey(block, "last_name");
	const firstNameKey = fieldKey(block, "first_name");
	const patronymicKey = fieldKey(block, "patronymic");
	const birthDateKey = fieldKey(block, "birth_date");
	const phoneKey = fieldKey(block, "phone");
	const namePrefix = block === "parent" ? "parent" : "parent2";

	return (
		<section
			className={`academy-modal__section academy-modal__section--grouped athlete-guardian-block${
				block === "parent2" ? " athlete-guardian-block--second" : ""
			}`}
			aria-labelledby={titleId}
		>
			<SectionTitle className="academy-modal__section-title" id={titleId}>
				{title}
			</SectionTitle>
			<p className="academy-modal__section-lead">
				Необязательно — для взрослых спортсменов блок можно оставить пустым
			</p>
			<div className="academy-modal__split">
				<div className="academy-modal__split-col academy-modal__split-col--identity">
					<TextField
						useDesignKit
						id={`${idPrefix}-${namePrefix}-last-name`}
						name={lastNameKey}
						label="Фамилия"
						autoComplete="family-name"
						maxLength={ATHLETE_NAME_MAX_LEN}
						value={form[lastNameKey]}
						error={fieldError(lastNameKey as AthleteFormField)}
						invalid={Boolean(fieldError(lastNameKey as AthleteFormField))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange(lastNameKey, e.target.value)}
					/>
					<TextField
						useDesignKit
						id={`${idPrefix}-${namePrefix}-first-name`}
						name={firstNameKey}
						label="Имя"
						autoComplete="given-name"
						maxLength={ATHLETE_NAME_MAX_LEN}
						value={form[firstNameKey]}
						error={fieldError(firstNameKey as AthleteFormField)}
						invalid={Boolean(fieldError(firstNameKey as AthleteFormField))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange(firstNameKey, e.target.value)}
					/>
					<TextField
						useDesignKit
						id={`${idPrefix}-${namePrefix}-patronymic`}
						name={patronymicKey}
						label="Отчество"
						autoComplete="additional-name"
						maxLength={ATHLETE_NAME_MAX_LEN}
						value={form[patronymicKey]}
						error={fieldError(patronymicKey as AthleteFormField)}
						invalid={Boolean(fieldError(patronymicKey as AthleteFormField))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange(patronymicKey, e.target.value)}
					/>
				</div>
				<div className="academy-modal__split-col academy-modal__split-col--contacts">
					<TextField
						useDesignKit
						id={`${idPrefix}-${namePrefix}-birth-date`}
						name={birthDateKey}
						label="Дата рождения"
						inputMode="numeric"
						placeholder="дд.мм.гггг"
						autoComplete="bday"
						value={form[birthDateKey]}
						error={fieldError(birthDateKey as AthleteFormField)}
						invalid={Boolean(fieldError(birthDateKey as AthleteFormField))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange(birthDateKey, e.target.value)}
					/>
					<TextField
						useDesignKit
						id={`${idPrefix}-${namePrefix}-phone`}
						name={phoneKey}
						label="Телефон"
						type="tel"
						autoComplete="tel"
						placeholder="+7 …"
						maxLength={ATHLETE_PHONE_INPUT_MAX_LEN}
						value={form[phoneKey]}
						error={fieldError(phoneKey as AthleteFormField)}
						invalid={Boolean(fieldError(phoneKey as AthleteFormField))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange(phoneKey, e.target.value)}
					/>
					<p className="academy-modal__col-hint">
						С кодом страны, с «+». Пробелы и дефисы можно — сохраним только цифры после «+».
					</p>
				</div>
			</div>
		</section>
	);
};

export default ParentRepresentativeFields;