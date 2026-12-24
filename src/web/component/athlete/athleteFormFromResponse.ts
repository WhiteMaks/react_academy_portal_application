import AthleteV1Response from "../../../api/models/athlete/AthleteV1Response";
import {formatDateRu} from "../../util/athleteDisplay";
import {formatPhoneForForm} from "../../util/phoneInput";
import {IDENTITY_KIND_BIRTH_CERTIFICATE, IDENTITY_KIND_PASSPORT} from "./athleteIdentityUtils";
import {isKyokushinQualificationCode} from "../../../api/constants/kyokushinQualifications";
import {AthleteFormValues, AthleteIdentityDocumentKind} from "./athleteFormTypes";

const mapIdentityKind = (kind?: string | null): AthleteIdentityDocumentKind => {
	const value = kind?.trim().toLowerCase();
	if (value === IDENTITY_KIND_PASSPORT) return IDENTITY_KIND_PASSPORT;
	return IDENTITY_KIND_BIRTH_CERTIFICATE;
};

export const athleteResponseToFormValues = (detail: AthleteV1Response): AthleteFormValues => {
	const savedKind = detail.identity_document_kind?.trim();
	const hasIdentity = Boolean(savedKind);

	return {
		last_name: detail.last_name,
		first_name: detail.first_name,
		patronymic: detail.patronymic?.trim() ?? "",
		birth_date: formatDateRu(detail.birth_date),
		phone: detail.phone?.trim() ? formatPhoneForForm(detail.phone) : "",
		identity_document_kind: hasIdentity ? mapIdentityKind(savedKind) : IDENTITY_KIND_BIRTH_CERTIFICATE,
		identity_series: hasIdentity ? (detail.identity_series?.trim() ?? "") : "",
		identity_number: hasIdentity ? (detail.identity_number?.trim() ?? "") : "",
		identity_issued_on:
			hasIdentity && detail.identity_issued_on ? formatDateRu(detail.identity_issued_on) : "",
		identity_issued_by: hasIdentity ? (detail.identity_issued_by?.trim() ?? "") : "",
		identity_unit_code: hasIdentity ? (detail.identity_unit_code?.trim() ?? "") : "",
		parent_last_name: detail.parent_last_name?.trim() ?? "",
		parent_first_name: detail.parent_first_name?.trim() ?? "",
		parent_patronymic: detail.parent_patronymic?.trim() ?? "",
		parent_birth_date: detail.parent_birth_date ? formatDateRu(detail.parent_birth_date) : "",
		parent_phone: detail.parent_phone?.trim() ? formatPhoneForForm(detail.parent_phone) : "",
		parent2_last_name: detail.parent2_last_name?.trim() ?? "",
		parent2_first_name: detail.parent2_first_name?.trim() ?? "",
		parent2_patronymic: detail.parent2_patronymic?.trim() ?? "",
		parent2_birth_date: detail.parent2_birth_date ? formatDateRu(detail.parent2_birth_date) : "",
		parent2_phone: detail.parent2_phone?.trim() ? formatPhoneForForm(detail.parent2_phone) : "",
		note: detail.note?.trim() ?? "",
		kyokushinQualificationCode:
			detail.kyokushin_qualification_code &&
			isKyokushinQualificationCode(detail.kyokushin_qualification_code.trim())
				? detail.kyokushin_qualification_code.trim()
				: ""
	};
};

export const isAthleteFormDirty = (form: AthleteFormValues, baseline: AthleteFormValues): boolean =>
	form.last_name !== baseline.last_name ||
	form.first_name !== baseline.first_name ||
	form.patronymic !== baseline.patronymic ||
	form.birth_date !== baseline.birth_date ||
	form.phone !== baseline.phone ||
	form.identity_document_kind !== baseline.identity_document_kind ||
	form.identity_series !== baseline.identity_series ||
	form.identity_number !== baseline.identity_number ||
	form.identity_issued_on !== baseline.identity_issued_on ||
	form.identity_issued_by !== baseline.identity_issued_by ||
	form.identity_unit_code !== baseline.identity_unit_code ||
	form.parent_last_name !== baseline.parent_last_name ||
	form.parent_first_name !== baseline.parent_first_name ||
	form.parent_patronymic !== baseline.parent_patronymic ||
	form.parent_birth_date !== baseline.parent_birth_date ||
	form.parent_phone !== baseline.parent_phone ||
	form.parent2_last_name !== baseline.parent2_last_name ||
	form.parent2_first_name !== baseline.parent2_first_name ||
	form.parent2_patronymic !== baseline.parent2_patronymic ||
	form.parent2_birth_date !== baseline.parent2_birth_date ||
	form.parent2_phone !== baseline.parent2_phone ||
	form.note !== baseline.note ||
	form.kyokushinQualificationCode !== baseline.kyokushinQualificationCode;