export type GroupFormField =
	| "name"
	| "coach_id"
	| "hall_id"
	| "direction"
	| "age_label"
	| "note";

export type GroupFormFieldErrors = Partial<Record<GroupFormField, string>>;

export type GroupFormValues = {
	name: string;
	coach_id: string;
	hall_id: string;
	hall_display: string;
	direction: string;
	age_label: string;
	note: string;
};

export const EMPTY_GROUP_FORM: GroupFormValues = {
	name: "",
	coach_id: "",
	hall_id: "",
	hall_display: "",
	direction: "",
	age_label: "",
	note: ""
};

export const GROUP_FIELD_FOCUS_ORDER: GroupFormField[] = [
	"name",
	"coach_id",
	"hall_id",
	"direction",
	"age_label",
	"note"
];