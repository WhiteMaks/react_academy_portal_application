export default interface PostGroupScheduleRuleV1Request {
	recurrence: string;
	once_date?: string;
	days_of_week?: number[];
	start_time: string;
	end_time: string;
	until_date?: string;
	note?: string;
}