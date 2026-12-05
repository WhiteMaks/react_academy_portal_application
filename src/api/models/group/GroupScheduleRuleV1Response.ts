export default interface GroupScheduleRuleV1Response {
	id: number;
	group_id: number;
	recurrence: string;
	once_date?: string | null;
	days_of_week?: number[] | null;
	start_time: string;
	end_time: string;
	until_date?: string | null;
	note?: string | null;
	created_at: string;
	updated_at: string;
}