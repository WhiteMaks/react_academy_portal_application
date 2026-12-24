import React, {FC, ReactNode} from "react";
import {
	ATHLETE_NAME_MAX_LEN,
	ATHLETE_NOTE_MAX_LEN,
	ATHLETE_PHONE_INPUT_MAX_LEN
} from "../../../api/constants/athleteFieldLimits";
import TextField from "../common/text_field/TextField";
import PhoneTextField from "../common/phone_field/PhoneTextField";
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
	/** Обёртка документа и родителей (только AthleteDetailPage — disclosure «Персональные данные»). */
	personalDataWrapper?: (personalDataContent: ReactNode) => ReactNode;
	/** Блок после персональных данных (например связанные спортсмены). */
	linkedAthletesSlot?: ReactNode;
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
	onIdentityKindChange,
	personalDataWrapper,
	linkedAthletesSlot
}) => {
	const SectionTitle = sectionHeading;
	const athleteTitleId = `${idPrefix}-athlete-block-title`;
	const guardianTitleId = `${idPrefix}-guardian-block-title`;
	const guardian2TitleId = `${idPrefix}-guardian-block2-title`;

	const personalDataFields = (
		<>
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
		</>
	);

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
							autoComplete="off"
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
							autoComplete="off"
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
							autoComplete="off"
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
							autoComplete="off"
							value={form.birth_date}
							error={fieldError("birth_date")}
							invalid={Boolean(fieldError("birth_date"))}
							readOnly={fieldsDisabled}
							onChange={e => onFieldChange("birth_date", e.target.value)}
						/>
						<PhoneTextField
							id={`${idPrefix}-phone`}
							name="phone"
							label="Телефон"
							placeholder="+7 (999) 999 99 99"
							maxLength={ATHLETE_PHONE_INPUT_MAX_LEN}
							value={form.phone}
							error={fieldError("phone")}
							invalid={Boolean(fieldError("phone"))}
							readOnly={fieldsDisabled}
							onChange={value => onFieldChange("phone", value)}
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
							Достаточно цифр: «+7» подставится сам, пробелы и скобки — для удобства.
						</p>
					</div>
				</div>
			</section>
			{personalDataWrapper ? personalDataWrapper(personalDataFields) : personalDataFields}
			{linkedAthletesSlot}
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