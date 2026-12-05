import {useCallback, useMemo} from "react";
import {useSearchParams} from "react-router-dom";
import {
	computeScheduleRange,
	parseAnchorDate,
	parseOptionalId,
	parseViewMode,
	ScheduleViewMode,
	shiftAnchorForView,
	todayIsoLocal
} from "../../util/scheduleCalendar";

export type ScheduleFilters = {
	branchId?: number;
	hallId?: number;
	coachId?: number;
	showInactive: boolean;
};

export type ScheduleUrlState = {
	view: ScheduleViewMode;
	anchorDate: string;
	filters: ScheduleFilters;
	range: {from: string; to: string};
};

const showInactiveFromParams = (params: URLSearchParams): boolean =>
	params.get("show_inactive") === "1" || params.get("show_inactive") === "true";

export const useScheduleUrlState = (): {
	state: ScheduleUrlState;
	setView: (view: ScheduleViewMode) => void;
	setAnchorDate: (iso: string) => void;
	goToday: () => void;
	shiftPeriod: (direction: -1 | 1) => void;
	setFilters: (next: Partial<ScheduleFilters>) => void;
	openMonth: (year: number, monthIndex0: number) => void;
} => {
	const [searchParams, setSearchParams] = useSearchParams();

	const state = useMemo((): ScheduleUrlState => {
		const view = parseViewMode(searchParams.get("view")) ?? "week";
		const anchorDate = parseAnchorDate(searchParams.get("date"));
		const filters: ScheduleFilters = {
			branchId: parseOptionalId(searchParams.get("branch_id")),
			hallId: parseOptionalId(searchParams.get("hall_id")),
			coachId: parseOptionalId(searchParams.get("coach_id")),
			showInactive: showInactiveFromParams(searchParams)
		};
		return {
			view,
			anchorDate,
			filters,
			range: computeScheduleRange(view, anchorDate)
		};
	}, [searchParams]);

	const patchParams = useCallback(
		(patch: (params: URLSearchParams) => void) => {
			setSearchParams(
				prev => {
					const next = new URLSearchParams(prev);
					patch(next);
					return next;
				},
				{replace: true}
			);
		},
		[setSearchParams]
	);

	const setView = useCallback(
		(view: ScheduleViewMode) => {
			patchParams(params => {
				if (view === "week") params.delete("view");
				else params.set("view", view);
			});
		},
		[patchParams]
	);

	const setAnchorDate = useCallback(
		(iso: string) => {
			patchParams(params => {
				if (iso === todayIsoLocal()) params.delete("date");
				else params.set("date", iso);
			});
		},
		[patchParams]
	);

	const goToday = useCallback(() => {
		patchParams(params => {
			params.delete("date");
		});
	}, [patchParams]);

	const shiftPeriod = useCallback(
		(direction: -1 | 1) => {
			const nextDate = shiftAnchorForView(state.view, state.anchorDate, direction);
			setAnchorDate(nextDate);
		},
		[state.anchorDate, state.view, setAnchorDate]
	);

	const setFilters = useCallback(
		(next: Partial<ScheduleFilters>) => {
			patchParams(params => {
				const merged: ScheduleFilters = {...state.filters, ...next};
				if (merged.branchId === undefined) params.delete("branch_id");
				else params.set("branch_id", String(merged.branchId));
				if (merged.hallId === undefined) params.delete("hall_id");
				else params.set("hall_id", String(merged.hallId));
				if (merged.coachId === undefined) params.delete("coach_id");
				else params.set("coach_id", String(merged.coachId));
				if (merged.showInactive) params.set("show_inactive", "1");
				else params.delete("show_inactive");
			});
		},
		[patchParams, state.filters]
	);

	const openMonth = useCallback(
		(year: number, monthIndex0: number) => {
			const m = String(monthIndex0 + 1).padStart(2, "0");
			const iso = `${year}-${m}-01`;
			patchParams(params => {
				params.set("view", "month");
				params.set("date", iso);
			});
		},
		[patchParams]
	);

	return {state, setView, setAnchorDate, goToday, shiftPeriod, setFilters, openMonth};
};