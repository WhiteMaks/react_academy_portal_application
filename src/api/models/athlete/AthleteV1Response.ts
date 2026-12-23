import AthleteBillingSummaryV1 from "./AthleteBillingSummaryV1";

export default interface AthleteV1Response {
	id: number;
	last_name: string;
	first_name: string;
	patronymic?: string | null;
	birth_date: string;
	phone?: string | null;
	parent_last_name?: string | null;
	parent_first_name?: string | null;
	parent_patronymic?: string | null;
	parent_birth_date?: string | null;
	parent_phone?: string | null;
	parent2_last_name?: string | null;
	parent2_first_name?: string | null;
	parent2_patronymic?: string | null;
	parent2_birth_date?: string | null;
	parent2_phone?: string | null;
	note?: string | null;
	identity_document_kind?: string | null;
	identity_series?: string | null;
	identity_number?: string | null;
	identity_issued_on?: string | null;
	identity_issued_by?: string | null;
	identity_unit_code?: string | null;
	kyokushin_qualification_code?: string | null;
	activity_status: string;
	archived_at?: string | null;
	created_at: string;
	updated_at: string;
	billing_summary?: AthleteBillingSummaryV1 | null;
}