export default interface SpecializationV1Response {
	id: number;
	name: string;
	activity_status: string;
	archived_at?: string | null;
	created_at: string;
	updated_at: string;
	groups_count?: number;
	coaches_count?: number;
}