export type AthleteIdentityDocumentKind = "passport" | "birth_certificate";

export type AthleteFormField =
	| "last_name"
	| "first_name"
	| "birth_date"
	| "phone"
	| "identity_series"
	| "identity_number"
	| "identity_unit_code"
	| "identity_issued_on"
	| "identity_issued_by"
	| "parent_last_name"
	| "parent_first_name"
	| "parent_birth_date"
	| "parent_phone"
	| "parent2_last_name"
	| "parent2_first_name"
	| "parent2_birth_date"
	| "parent2_phone"
	| "patronymic"
	| "parent_patronymic"
	| "parent2_patronymic"
	| "note";

export type AthleteFormFieldErrors = Partial<
	Record<AthleteFormField | "parent_block" | "parent2_block" | "identity_block", string>
>;

export const PARENT_PARTIAL_BANNER =
	"Заполните все поля родителя или оставьте блок пустым.";
export const PARENT2_PARTIAL_BANNER =
	"Заполните все поля второго родителя или оставьте блок пустым.";

export type AthleteFormValues = {
	last_name: string;
	first_name: string;
	patronymic: string;
	birth_date: string;
	phone: string;
	identity_document_kind: AthleteIdentityDocumentKind;
	identity_series: string;
	identity_number: string;
	identity_issued_on: string;
	identity_issued_by: string;
	identity_unit_code: string;
	parent_last_name: string;
	parent_first_name: string;
	parent_patronymic: string;
	parent_birth_date: string;
	parent_phone: string;
	parent2_last_name: string;
	parent2_first_name: string;
	parent2_patronymic: string;
	parent2_birth_date: string;
	parent2_phone: string;
	note: string;
	kyokushinQualificationCode: string;
};

export const EMPTY_ATHLETE_FORM: AthleteFormValues = {
	last_name: "",
	first_name: "",
	patronymic: "",
	birth_date: "",
	phone: "",
	identity_document_kind: "birth_certificate",
	identity_series: "",
	identity_number: "",
	identity_issued_on: "",
	identity_issued_by: "",
	identity_unit_code: "",
	parent_last_name: "",
	parent_first_name: "",
	parent_patronymic: "",
	parent_birth_date: "",
	parent_phone: "",
	parent2_last_name: "",
	parent2_first_name: "",
	parent2_patronymic: "",
	parent2_birth_date: "",
	parent2_phone: "",
	note: "",
	kyokushinQualificationCode: ""
};

export const ATHLETE_FIELD_FOCUS_ORDER: AthleteFormField[] = [
	"last_name",
	"first_name",
	"patronymic",
	"birth_date",
	"phone",
	"identity_series",
	"identity_number",
	"identity_unit_code",
	"identity_issued_on",
	"identity_issued_by",
	"parent_last_name",
	"parent_first_name",
	"parent_patronymic",
	"parent_birth_date",
	"parent_phone",
	"parent2_last_name",
	"parent2_first_name",
	"parent2_patronymic",
	"parent2_birth_date",
	"parent2_phone",
	"note"
];