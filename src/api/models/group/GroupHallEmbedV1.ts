export default interface GroupHallEmbedV1 {
	id: number;
	name: string;
	branch_id?: number | null;
	branch_name?: string | null;
	activity_status: string;
}