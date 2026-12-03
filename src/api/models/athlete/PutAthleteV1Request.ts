export default interface PutAthleteV1Request {
	last_name: string;
	first_name: string;
	patronymic?: string;
	birth_date: string;
	phone: string;
	parent_last_name?: string;
	parent_first_name?: string;
	parent_patronymic?: string;
	parent_birth_date?: string;
	parent_phone?: string;
	note?: string;
	identity_document_kind?: string | null;
	identity_series?: string | null;
	identity_number?: string | null;
	identity_issued_on?: string | null;
	identity_issued_by?: string | null;
	identity_unit_code?: string | null;
	activity_status: string;
}