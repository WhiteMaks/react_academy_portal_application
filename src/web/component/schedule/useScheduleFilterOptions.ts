import {useEffect, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import ScheduleFilterBranchOptionV1 from "../../../api/models/schedule/ScheduleFilterBranchOptionV1";
import ScheduleFilterCoachOptionV1 from "../../../api/models/schedule/ScheduleFilterCoachOptionV1";
import ScheduleFilterHallOptionV1 from "../../../api/models/schedule/ScheduleFilterHallOptionV1";

export type ScheduleFilterOptionsState = {
	branches: ScheduleFilterBranchOptionV1[];
	halls: ScheduleFilterHallOptionV1[];
	coaches: ScheduleFilterCoachOptionV1[];
	groupOptions: {id: number; name: string}[];
	inactiveGroupIds: Set<number>;
	loading: boolean;
};

const emptyState = (): ScheduleFilterOptionsState => ({
	branches: [],
	halls: [],
	coaches: [],
	groupOptions: [],
	inactiveGroupIds: new Set(),
	loading: true
});

export const useScheduleFilterOptions = (showInactive: boolean): ScheduleFilterOptionsState => {
	const [state, setState] = useState<ScheduleFilterOptionsState>(emptyState);

	useEffect(() => {
		let cancelled = false;
		setState(prev => ({...prev, loading: true}));

		const service = AcademyPortalService.getInstance();
		void service
			.getScheduleFilterOptionsV1({include_inactive_groups: showInactive})
			.then(data => {
				if (cancelled) return;
				const inactiveGroupIds = showInactive
					? new Set(
							data.groups
								.filter(group => group.activity_status === "inactive")
								.map(group => group.id)
						)
					: new Set<number>();
				const groupOptions = data.groups
					.filter(group => group.activity_status === "active")
					.map(group => ({id: group.id, name: group.name}));
				setState({
					branches: data.branches,
					halls: data.halls,
					coaches: data.coaches,
					groupOptions,
					inactiveGroupIds,
					loading: false
				});
			})
			.catch(() => {
				if (!cancelled) {
					setState({...emptyState(), loading: false});
				}
			});

		return () => {
			cancelled = true;
		};
	}, [showInactive]);

	return state;
};