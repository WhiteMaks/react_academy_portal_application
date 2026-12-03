import ScheduleFilterBranchOptionV1 from "./ScheduleFilterBranchOptionV1";
import ScheduleFilterCoachOptionV1 from "./ScheduleFilterCoachOptionV1";
import ScheduleFilterGroupOptionV1 from "./ScheduleFilterGroupOptionV1";
import ScheduleFilterHallOptionV1 from "./ScheduleFilterHallOptionV1";

export default interface GetScheduleFilterOptionsV1Response {
	branches: ScheduleFilterBranchOptionV1[];
	halls: ScheduleFilterHallOptionV1[];
	coaches: ScheduleFilterCoachOptionV1[];
	groups: ScheduleFilterGroupOptionV1[];
}