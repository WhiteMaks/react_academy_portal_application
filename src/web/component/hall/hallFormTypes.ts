export type HallFormField = "name" | "subtitle" | "note";

export type HallFormFieldErrors = Partial<Record<HallFormField, string>>;

export type HallFormValues = {
	name: string;
	subtitle: string;
	note: string;
};

export const EMPTY_HALL_FORM: HallFormValues = {
	name: "",
	subtitle: "",
	note: ""
};

export const HALL_FIELD_FOCUS_ORDER: HallFormField[] = ["name", "subtitle", "note"];