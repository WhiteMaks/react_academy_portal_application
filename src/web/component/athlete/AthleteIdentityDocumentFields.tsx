import React, {FC, useState} from "react";
import {
	ATHLETE_IDENTITY_PASSPORT_NUMBER_LEN,
	ATHLETE_IDENTITY_PASSPORT_SERIES_LEN,
	ATHLETE_IDENTITY_SERIES_MAX_LEN,
	ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN,
	ATHLETE_IDENTITY_CERTIFICATE_NUMBER_LEN,
	ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN
} from "../../../api/constants/athleteFieldLimits";
import TextField from "../common/text_field/TextField";
import {
	IDENTITY_KIND_BIRTH_CERTIFICATE,
	IDENTITY_KIND_PASSPORT,
	formatIdentityCopyText,
	identityBlockComplete,
	identityBlockFilled
} from "./athleteIdentityUtils";
import {AthleteFormField, AthleteFormValues, AthleteIdentityDocumentKind} from "./athleteFormTypes";

export type AthleteIdentityDocumentFieldsProps = {
	form: AthleteFormValues;
	fieldError: (field: AthleteFormField) => string | undefined;
	onFieldChange: (key: keyof AthleteFormValues, value: string) => void;
	onKindChange: (kind: AthleteIdentityDocumentKind) => void;
	idPrefix?: string;
	sectionHeading?: "h2" | "h3";
	fieldsDisabled?: boolean;
	showCopyButton?: boolean;
	onCopyClick?: () => void;
	copyDisabled?: boolean;
};

const AthleteIdentityDocumentFields: FC<AthleteIdentityDocumentFieldsProps> = ({
	form,
	fieldError,
	onFieldChange,
	onKindChange,
	idPrefix = "athlete",
	sectionHeading = "h3",
	fieldsDisabled = false,
	showCopyButton = false,
	onCopyClick,
	copyDisabled = true
}) => {
	const SectionTitle = sectionHeading;
	const titleId = `${idPrefix}-identity-block-title`;
	const [switchHint, setSwitchHint] = useState(false);
	const kind = form.identity_document_kind;
	const isPassport = kind === IDENTITY_KIND_PASSPORT;
	const seriesMaxLength = isPassport ? ATHLETE_IDENTITY_PASSPORT_SERIES_LEN : ATHLETE_IDENTITY_SERIES_MAX_LEN;
	const seriesPlaceholder = isPassport ? "0000" : "Серия ЗАГС";
	const numberMaxLength = isPassport
		? ATHLETE_IDENTITY_PASSPORT_NUMBER_LEN
		: ATHLETE_IDENTITY_CERTIFICATE_NUMBER_LEN;
	const issuedByLabel =
		showCopyButton && !isPassport ? "Кем выдан (ЗАГС)" : "Кем выдан";
	const filled = identityBlockFilled(form);
	const copyPreview = showCopyButton && identityBlockComplete(form) ? formatIdentityCopyText(form) : null;

	const handleKindClick = (next: AthleteIdentityDocumentKind) => {
		if (next === kind) return;
		onKindChange(next);
		setSwitchHint(true);
	};

	return (
		<section
			className={`academy-modal__section academy-modal__section--grouped identity-document${filled ? " identity-document--filled" : ""}`}
			data-identity-kind={kind}
			aria-labelledby={titleId}
		>
			{showCopyButton ? (
				<div className="identity-document__title-row">
					<SectionTitle className="academy-modal__section-title" id={titleId}>
						Документ
					</SectionTitle>
					<button
						type="button"
						className="btn btn--small identity-document__copy"
						disabled={copyDisabled || fieldsDisabled}
						onClick={onCopyClick}
					>
						Скопировать реквизиты
					</button>
				</div>
			) : (
				<SectionTitle className="academy-modal__section-title" id={titleId}>
					Документ
				</SectionTitle>
			)}
			<p className="academy-modal__section-lead identity-document__type-hint">
				Необязательно — паспорт или свидетельство о рождении
			</p>
			<div
				className="segmented-control identity-document__kind"
				role="group"
				aria-label="Тип документа"
			>
				<button
					type="button"
					className={`segmented-control__item${kind === IDENTITY_KIND_PASSPORT ? " is-active" : ""}`}
					aria-pressed={kind === IDENTITY_KIND_PASSPORT}
					disabled={fieldsDisabled}
					onClick={() => handleKindClick(IDENTITY_KIND_PASSPORT)}
				>
					Паспорт
				</button>
				<button
					type="button"
					className={`segmented-control__item${kind === IDENTITY_KIND_BIRTH_CERTIFICATE ? " is-active" : ""}`}
					aria-pressed={kind === IDENTITY_KIND_BIRTH_CERTIFICATE}
					disabled={fieldsDisabled}
					onClick={() => handleKindClick(IDENTITY_KIND_BIRTH_CERTIFICATE)}
				>
					Свидетельство о рождении
				</button>
			</div>
			{switchHint ? (
				<p className="identity-document__switch-hint">При смене типа поля предыдущего документа очищены.</p>
			) : null}
			<div className="identity-document__fields">
				<div className="identity-document__row identity-document__row--triple">
					<TextField
						useDesignKit
						id={`${idPrefix}-identity-series`}
						name="identity_series"
						label="Серия"
						autoComplete="off"
						maxLength={seriesMaxLength}
						placeholder={seriesPlaceholder}
						value={form.identity_series}
						error={fieldError("identity_series")}
						invalid={Boolean(fieldError("identity_series"))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange("identity_series", e.target.value)}
					/>
					<TextField
						useDesignKit
						id={`${idPrefix}-identity-number`}
						name="identity_number"
						label="Номер"
						autoComplete="off"
						inputMode="numeric"
						maxLength={numberMaxLength}
						placeholder="000000"
						value={form.identity_number}
						error={fieldError("identity_number")}
						invalid={Boolean(fieldError("identity_number"))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange("identity_number", e.target.value)}
					/>
					<div className="identity-document__field--passport-only">
					<TextField
						useDesignKit
						id={`${idPrefix}-identity-unit-code`}
						name="identity_unit_code"
						label="Код подразделения"
						autoComplete="off"
						inputMode="numeric"
						maxLength={ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN}
						placeholder="000-000"
						value={form.identity_unit_code}
						error={fieldError("identity_unit_code")}
						invalid={Boolean(fieldError("identity_unit_code"))}
						readOnly={fieldsDisabled || !isPassport}
						disabled={!isPassport}
						onChange={e => onFieldChange("identity_unit_code", e.target.value)}
					/>
					</div>
				</div>
				<div className="identity-document__row">
					<TextField
						useDesignKit
						id={`${idPrefix}-identity-issued-on`}
						name="identity_issued_on"
						label="Дата выдачи"
						inputMode="numeric"
						placeholder="дд.мм.гггг"
						autoComplete="off"
						value={form.identity_issued_on}
						error={fieldError("identity_issued_on")}
						invalid={Boolean(fieldError("identity_issued_on"))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange("identity_issued_on", e.target.value)}
					/>
					<div className="identity-document__issued-by">
					<TextField
						useDesignKit
						id={`${idPrefix}-identity-issued-by`}
						name="identity_issued_by"
						label={issuedByLabel}
						autoComplete="off"
						maxLength={ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN}
						placeholder="Орган выдачи или ЗАГС"
						value={form.identity_issued_by}
						error={fieldError("identity_issued_by")}
						invalid={Boolean(fieldError("identity_issued_by"))}
						readOnly={fieldsDisabled}
						onChange={e => onFieldChange("identity_issued_by", e.target.value)}
					/>
					</div>
				</div>
			</div>
			{copyPreview ? (
				<p className="academy-field__hint identity-document__copy-sample">
					{`Пример в буфере при «Скопировать реквизиты»:\n${copyPreview}`}
				</p>
			) : null}
		</section>
	);
};

export default AthleteIdentityDocumentFields;