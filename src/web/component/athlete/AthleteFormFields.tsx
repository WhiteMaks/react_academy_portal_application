import React, {FC} from "react";
import {
	ATHLETE_NAME_MAX_LEN,
	ATHLETE_NOTE_MAX_LEN,
	ATHLETE_PHONE_INPUT_MAX_LEN
} from "../../../api/constants/athleteFieldLimits";
import TextField from "../common/text_field/TextField";
import TextAreaField from "../common/text_area_field/TextAreaField";
import {KYOKUSHIN_QUALIFICATION_FIELD_HINT} from "../../../api/constants/kyokushinQualifications";
import BeltSelect from "../common/belt_select/BeltSelect";
import AthleteIdentityDocumentFields from "./AthleteIdentityDocumentFields";
import ParentRepresentativeFields from "./ParentRepresentativeFields";
import {AthleteFormField, AthleteFormValues, AthleteIdentityDocumentKind} from "./athleteFormTypes";

export type AthleteFormFieldsProps = {
	form: AthleteFormValues;
	fieldError: (field: AthleteFormField) => string | undefined;
	onFieldChange: (key: keyof AthleteFormValues, value: string) => void;
	idPrefix?: string;
	sectionHeading?: "h2" | "h3";
	noteAsTextarea?: boolean;
	fieldsDisabled?: boolean;
	showIdentityCopyButton?: boolean;
	onIdentityCopy?: () => void;
	identityCopyDisabled?: boolean;
	onIdentityKindChange?: (kind: AthleteIdentityDocumentKind) => void;
};

const AthleteFormFields: FC<AthleteFormFieldsProps> = ({
	form,
	fieldError,
	onFieldChange,
	idPrefix = "athlete",
	sectionHeading = "h3",
	noteAsTextarea = false,
	fieldsDisabled = false,
	showIdentityCopyButton = false,
	onIdentityCopy,
	identityCopyDisabled = true,
	onIdentityKindChange
}) => {
	const SectionTitle = sectionHeading;
	const athleteTitleId = `${idPrefix}-athlete-block-title`;
	const guardianTitleId = `${idPrefix}-guardian-block-title`;
	const guardian2TitleId = `${idPrefix}-guardian-block2-title`;

	return (
		<div className="academy-modal__sections">
			<section className="academy-modal__section" aria-labelledby={athleteTitleId}>
				<SectionTitle className="academy-modal__section-title" id={athleteTitleId}>
					Спортсмен
				</SectionTitle>
				<div className="academy-modal__split">
					<div className="academy-modal__split-col academy-modal__split-col--identity">
						<TextField
							useDesignKit
							showRequiredIndicator
							required
							id={`${idPrefix}-last-name`}
							name="last_name"
							label="Фамилия"
							autoComplete="family-name"
							maxLength={ATHLETE_NAME_MAX_LEN}
							value={form.last_name}
							error={fieldError("last_name")}
							invalid={Boolean(fieldError("last_name"))}
							readOnly={fieldsDisabled}
							onChange={e => onFieldChange("last_name", e.target.value)}
						/>
						<TextField
							useDesignKit
							showRequiredIndicator
							required
							id={`${idPrefix}-first-name`}
							name="first_name"
							label="Имя"
							autoComplete="given-name"
							maxLength={ATHLETE_NAME_MAX_LEN}
							value={form.first_name}
							error={fieldError("first_name")}
							invalid={Boolean(fieldError("first_name"))}
							readOnly={fieldsDisabled}
							onChange={e => onFieldChange("first_name", e.target.value)}
						/>
						<TextField
							useDesignKit
							id={`${idPrefix}-patronymic`}
							name="patronymic"
							label="Отчество"
							autoComplete="additional-name"
							maxLength={ATHLETE_NAME_MAX_LEN}
							value={form.patronymic}
							error={fieldError("patronymic")}
							invalid={Boolean(fieldError("patronymic"))}
							readOnly={fieldsDisabled}
							onChange={e => onFieldChange("patronymic", e.target.value)}
						/>
					</div>
					<div className="academy-modal__split-col academy-modal__split-col--contacts">
						<TextField
							useDesignKit
							showRequiredIndicator
							required
							id={`${idPrefix}-birth-date`}
							name="birth_date"
							label="Дата рождения"
							inputMode="numeric"
							placeholder="дд.мм.гггг"
							autoComplete="bday"
							value={form.birth_date}
							error={fieldError("birth_date")}
							invalid={Boolean(fieldError("birth_date"))}
							readOnly={fieldsDisabled}
							onChange={e => onFieldChange("birth_date", e.target.value)}
						/>
						<TextField
							useDesignKit
							showRequiredIndicator
							required
							id={`${idPrefix}-phone`}
							name="phone"
							label="Телефон"
							type="tel"
							autoComplete="tel"
							placeholder="+7 …"
							maxLength={ATHLETE_PHONE_INPUT_MAX_LEN}
							value={form.phone}
							error={fieldError("phone")}
							invalid={Boolean(fieldError("phone"))}
							readOnly={fieldsDisabled}
							onChange={e => onFieldChange("phone", e.target.value)}
						/>
						<BeltSelect
							id={`${idPrefix}-kyokushin-qualification`}
							label="Квалификация"
							hint={KYOKUSHIN_QUALIFICATION_FIELD_HINT}
							value={form.kyokushinQualificationCode}
							disabled={fieldsDisabled}
							onChange={code => onFieldChange("kyokushinQualificationCode", code)}
						/>
						<p className="academy-modal__col-hint">
							С кодом страны, с «+». Пробелы и дефисы можно — сохраним только цифры после «+».
						</p>
					</div>
				</div>
			</section>
			<AthleteIdentityDocumentFields
				form={form}
				fieldError={fieldError}
				onFieldChange={onFieldChange}
				onKindChange={kind => onIdentityKindChange?.(kind)}
				idPrefix={idPrefix}
				sectionHeading={sectionHeading}
				fieldsDisabled={fieldsDisabled}
				showCopyButton={showIdentityCopyButton}
				onCopyClick={onIdentityCopy}
				copyDisabled={identityCopyDisabled}
			/>
			<ParentRepresentativeFields
				block="parent"
				form={form}
				fieldError={fieldError}
				onFieldChange={onFieldChange}
				idPrefix={idPrefix}
				sectionHeading={sectionHeading}
				title="Родитель / законный представитель"
				titleId={guardianTitleId}
				fieldsDisabled={fieldsDisabled}
			/>
			<ParentRepresentativeFields
				block="parent2"
				form={form}
				fieldError={fieldError}
				onFieldChange={onFieldChange}
				idPrefix={idPrefix}
				sectionHeading={sectionHeading}
				title="Второй родитель / законный представитель"
				titleId={guardian2TitleId}
				fieldsDisabled={fieldsDisabled}
			/>
			{noteAsTextarea ? (
				<TextAreaField
					useDesignKit
					fullWidth
					id={`${idPrefix}-note`}
					name="note"
					label="Примечание"
					rows={4}
					placeholder="Дополнительная информация о спортсмене"
					maxLength={ATHLETE_NOTE_MAX_LEN}
					value={form.note}
					error={fieldError("note")}
					invalid={Boolean(fieldError("note"))}
					readOnly={fieldsDisabled}
					onChange={e => onFieldChange("note", e.target.value)}
				/>
			) : (
				<TextField
					useDesignKit
					id={`${idPrefix}-note`}
					name="note"
					label="Примечание"
					maxLength={ATHLETE_NOTE_MAX_LEN}
					value={form.note}
					error={fieldError("note")}
					invalid={Boolean(fieldError("note"))}
					readOnly={fieldsDisabled}
					onChange={e => onFieldChange("note", e.target.value)}
				/>
			)}
		</div>
	);
};

export default AthleteFormFields;