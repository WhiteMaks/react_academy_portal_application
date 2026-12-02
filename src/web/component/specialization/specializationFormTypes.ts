export type SpecializationFormField = "name";

export type SpecializationFormFieldErrors = Partial<Record<SpecializationFormField, string>>;

export type SpecializationFormValues = {
	name: string;
	activity_status: "active" | "inactive";
};

export const EMPTY_SPECIALIZATION_CREATE: Pick<SpecializationFormValues, "name"> = {name: ""};

export const SPECIALIZATION_FIELD_FOCUS_ORDER: SpecializationFormField[] = ["name"];