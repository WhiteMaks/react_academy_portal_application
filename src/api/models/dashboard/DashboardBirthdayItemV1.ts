export type DashboardBirthdayPersonKindV1 = "athlete" | "coach";

export type DashboardBirthdayRelativeLabelV1 = "today" | "yesterday" | "tomorrow";

export default interface DashboardBirthdayItemV1 {
	person_kind: DashboardBirthdayPersonKindV1;
	id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	birth_date: string;
	occurrence_date: string;
	day_offset: number;
	relative_label?: DashboardBirthdayRelativeLabelV1 | null;
	turning_age: number;
}