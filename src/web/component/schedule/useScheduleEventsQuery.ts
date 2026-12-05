import {useCallback, useEffect, useRef, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import GetScheduleEventsV1Response from "../../../api/models/schedule/GetScheduleEventsV1Response";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import {toApiFailure, type ApiFailure} from "../../../api/ApiError";

export type ScheduleEventsQueryParams = {
	from: string;
	to: string;
	branchId?: number;
	hallId?: number;
	coachId?: number;
	showInactive: boolean;
};

export type ScheduleEventsQueryState = {
	events: ScheduleEventV1Response[];
	from?: string;
	to?: string;
	total: number;
	loading: boolean;
	errorKind?: ApiFailure["kind"];
};

const STALE_MS = 400;

export const useScheduleEventsQuery = (
	params: ScheduleEventsQueryParams
): ScheduleEventsQueryState & {refetch: () => void} => {
	const [state, setState] = useState<ScheduleEventsQueryState>({
		events: [],
		total: 0,
		loading: true
	});
	const [tick, setTick] = useState(0);
	const lastGoodRef = useRef<ScheduleEventsQueryState | null>(null);
	const mountedAt = useRef(0);

	const refetch = useCallback(() => setTick(value => value + 1), []);

	const queryKey = [
		params.from,
		params.to,
		params.branchId ?? "",
		params.hallId ?? "",
		params.coachId ?? "",
		params.showInactive ? "all" : "active",
		tick
	].join("|");

	useEffect(() => {
		let cancelled = false;
		const started = Date.now();
		mountedAt.current = started;

		setState(prev => ({
			...prev,
			loading: prev.events.length === 0,
			errorKind: undefined
		}));

		const baseQuery = {
			from: params.from,
			to: params.to,
			branch_id: params.branchId,
			hall_id: params.hallId,
			coach_id: params.coachId
		};
		const service = AcademyPortalService.getInstance();
		const fetchEvents = params.showInactive
			? Promise.all([
					service.getScheduleEventsV1({...baseQuery, activity_status: "active"}),
					service.getScheduleEventsV1({...baseQuery, activity_status: "inactive"})
			  ]).then(([activePage, inactivePage]) => {
					const merged = [...activePage.events, ...inactivePage.events];
					return {
						events: merged,
						from: activePage.from,
						to: activePage.to,
						total: activePage.total + inactivePage.total
					} satisfies GetScheduleEventsV1Response;
			  })
			: service.getScheduleEventsV1({...baseQuery, activity_status: "active"});

		void fetchEvents
			.then((response: GetScheduleEventsV1Response) => {
				if (cancelled) return;
				const elapsed = Date.now() - started;
				const apply = () => {
					const next: ScheduleEventsQueryState = {
						events: response.events,
						from: response.from,
						to: response.to,
						total: response.total,
						loading: false
					};
					lastGoodRef.current = next;
					setState(next);
				};
				if (elapsed < STALE_MS && lastGoodRef.current) {
					window.setTimeout(apply, STALE_MS - elapsed);
				} else {
					apply();
				}
			})
			.catch(error => {
				if (cancelled) return;
				const failure = toApiFailure(error);
				setState(prev => ({
					...prev,
					loading: false,
					errorKind: failure.kind
				}));
			});

		return () => {
			cancelled = true;
		};
	}, [queryKey, params.branchId, params.coachId, params.from, params.hallId, params.showInactive, params.to]);

	return {...state, refetch};
};