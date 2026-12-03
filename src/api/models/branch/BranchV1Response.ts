export default interface BranchV1Response {
	id: number;
	name: string;
	address: string;
	note?: string | null;
	activity_status: string;
	halls_active?: number;
	halls_total?: number;
	archived_at?: string | null;
	created_at: string;
	updated_at: string;
}