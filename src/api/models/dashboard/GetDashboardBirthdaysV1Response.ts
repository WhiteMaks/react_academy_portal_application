import DashboardBirthdayItemV1 from "./DashboardBirthdayItemV1";

export default interface GetDashboardBirthdaysV1Response {
	anchor_date: string;
	window_days: number;
	from_date: string;
	to_date: string;
	items: DashboardBirthdayItemV1[];
}