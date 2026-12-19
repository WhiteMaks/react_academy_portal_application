import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import AcademyPortalService from "../../api/AcademyPortalService";
import {toApiFailure} from "../../api/ApiError";
import AttendanceSessionSummaryV1Response from "../../api/models/attendance/AttendanceSessionSummaryV1Response";
import DashboardBirthdayItemV1 from "../../api/models/dashboard/DashboardBirthdayItemV1";
import GetPaymentsOverviewV1Response from "../../api/models/payments/GetPaymentsOverviewV1Response";
import GroupV1Response from "../../api/models/group/GroupV1Response";
import ScheduleEventV1Response from "../../api/models/schedule/ScheduleEventV1Response";
import {
	clubWeekMondayIso,
	todayIsoInClubTz,
	weekDaysFromMonday,
	yesterdayIsoInClubTz
} from "../util/clubCalendar";
import {formatGroupCoachesNames, groupCoachesFieldLabel} from "../util/groupDisplay";

export type HomeSectionStatus = "idle" | "loading" | "ready" | "error";

export type HomeKpiSnapshot = {
	athletesTotal: number;
	coachesTotal: number;
	groupsTotal: number;
	paymentAttentionCount: number;
};

export type HomeTodaySessionRow = {
	summary: AttendanceSessionSummaryV1Response;
	coachLabel: "Тренер" | "Тренеры";
	coachNames: string;
};

export type HomeGroupsSnapshot = {
	total: number;
	top: GroupV1Response[];
};

export type HomeAttentionUnclosed = {
	session: AttendanceSessionSummaryV1Response;
};

export type HomeClubDates = {
	today: string;
	yesterday: string;
	weekMonday: string;
	weekDays: string[];
};

export type UseHomeDashboardData = {
	clubDates: HomeClubDates;
	kpiStatus: HomeSectionStatus;
	kpi: HomeKpiSnapshot | null;
	scheduleStatus: HomeSectionStatus;
	todaySessions: HomeTodaySessionRow[];
	scheduleEvents: ScheduleEventV1Response[];
	groupsStatus: HomeSectionStatus;
	groups: HomeGroupsSnapshot | null;
	attentionStatus: HomeSectionStatus;
	paymentsOverview: GetPaymentsOverviewV1Response | null;
	yesterdayUnclosed: AttendanceSessionSummaryV1Response[];
	birthdaysStatus: HomeSectionStatus;
	birthdays: DashboardBirthdayItemV1[] | null;
	birthdaysFromDate: string | null;
	birthdaysToDate: string | null;
	retryKpi: () => void;
	retrySchedule: () => void;
	retryGroups: () => void;
	retryAttention: () => void;
	retryBirthdays: () => void;
	onUnauthorized: () => void;
};

const paymentAttentionCount = (overview: GetPaymentsOverviewV1Response): number => {
	const ids = new Set<number>();
	for (const row of overview.no_sessions) ids.add(row.athlete_id);
	for (const row of overview.sessions_low) ids.add(row.athlete_id);
	return ids.size;
};

const scheduleCoachKey = (groupId: number, ruleId: number): string => `${groupId}:${ruleId}`;

const buildCoachMap = (events: ScheduleEventV1Response[]): Map<string, ScheduleEventV1Response> => {
	const map = new Map<string, ScheduleEventV1Response>();
	for (const event of events) {
		map.set(scheduleCoachKey(event.group_id, event.rule_id), event);
	}
	return map;
};

const enrichSessions = (
	summaries: AttendanceSessionSummaryV1Response[],
	events: ScheduleEventV1Response[]
): HomeTodaySessionRow[] => {
	const coachMap = buildCoachMap(events);
	return [...summaries]
		.sort((a, b) => a.start_time.localeCompare(b.start_time))
		.map(summary => {
			const event = coachMap.get(scheduleCoachKey(summary.group_id, summary.rule_id));
			const coachNames = event ? formatGroupCoachesNames(event.coaches) : "—";
			const coachLabel = event ? groupCoachesFieldLabel(event.coaches.length) : "Тренер";
			return {
				summary,
				coachLabel,
				coachNames
			};
		});
};

export const useHomeDashboardData = (onUnauthorized: () => void): UseHomeDashboardData => {
	const service = useMemo(() => AcademyPortalService.getInstance(), []);

	const clubDates = useMemo((): HomeClubDates => {
		const today = todayIsoInClubTz();
		const weekMonday = clubWeekMondayIso(today);
		return {
			today,
			yesterday: yesterdayIsoInClubTz(),
			weekMonday,
			weekDays: weekDaysFromMonday(weekMonday)
		};
	}, []);

	const [kpiStatus, setKpiStatus] = useState<HomeSectionStatus>("idle");
	const [kpi, setKpi] = useState<HomeKpiSnapshot | null>(null);

	const [scheduleStatus, setScheduleStatus] = useState<HomeSectionStatus>("idle");
	const [todaySessions, setTodaySessions] = useState<HomeTodaySessionRow[]>([]);
	const [scheduleEvents, setScheduleEvents] = useState<ScheduleEventV1Response[]>([]);

	const [groupsStatus, setGroupsStatus] = useState<HomeSectionStatus>("idle");
	const [groups, setGroups] = useState<HomeGroupsSnapshot | null>(null);

	const [attentionStatus, setAttentionStatus] = useState<HomeSectionStatus>("idle");
	const [paymentsOverview, setPaymentsOverview] = useState<GetPaymentsOverviewV1Response | null>(null);
	const [yesterdayUnclosed, setYesterdayUnclosed] = useState<AttendanceSessionSummaryV1Response[]>([]);

	const [birthdaysStatus, setBirthdaysStatus] = useState<HomeSectionStatus>("idle");
	const [birthdays, setBirthdays] = useState<DashboardBirthdayItemV1[] | null>(null);
	const [birthdaysFromDate, setBirthdaysFromDate] = useState<string | null>(null);
	const [birthdaysToDate, setBirthdaysToDate] = useState<string | null>(null);

	const unauthorizedRef = useRef(false);
	const handleFailure = useCallback(
		(error: unknown): boolean => {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				if (!unauthorizedRef.current) {
					unauthorizedRef.current = true;
					onUnauthorized();
				}
				return true;
			}
			return false;
		},
		[onUnauthorized]
	);

	const loadKpi = useCallback(async () => {
		setKpiStatus("loading");
		const results = await Promise.allSettled([
			service.getAthletesV1({limit: 1, offset: 0}),
			service.getCoachesV1({limit: 1, offset: 0}),
			service.getGroupsV1({limit: 1, offset: 0}),
			service.getPaymentsOverviewV1({})
		]);
		if (results.some(r => r.status === "rejected" && handleFailure((r as PromiseRejectedResult).reason))) {
			return;
		}
		const rejected = results.find(r => r.status === "rejected");
		if (rejected) {
			setKpiStatus("error");
			setKpi(null);
			return;
		}
		const athletes = (results[0] as PromiseFulfilledResult<Awaited<ReturnType<typeof service.getAthletesV1>>>)
			.value;
		const coaches = (results[1] as PromiseFulfilledResult<Awaited<ReturnType<typeof service.getCoachesV1>>>)
			.value;
		const groupsList = (results[2] as PromiseFulfilledResult<Awaited<ReturnType<typeof service.getGroupsV1>>>)
			.value;
		const overview = (results[3] as PromiseFulfilledResult<GetPaymentsOverviewV1Response>).value;
		setKpi({
			athletesTotal: athletes.total,
			coachesTotal: coaches.total,
			groupsTotal: groupsList.total,
			paymentAttentionCount: paymentAttentionCount(overview)
		});
		setKpiStatus("ready");
	}, [handleFailure, service]);

	const loadSchedule = useCallback(async () => {
		setScheduleStatus("loading");
		const {today} = clubDates;
		const results = await Promise.allSettled([
			service.getScheduleEventsV1({from: today, to: today}),
			service.getAttendanceSessionsSummaryV1(today)
		]);
		if (results.some(r => r.status === "rejected" && handleFailure((r as PromiseRejectedResult).reason))) {
			return;
		}
		const rejected = results.find(r => r.status === "rejected");
		if (rejected) {
			setScheduleStatus("error");
			setTodaySessions([]);
			setScheduleEvents([]);
			return;
		}
		const [eventsResponse, summaries] = results.map(r => (r as PromiseFulfilledResult<unknown>).value) as [
			{events: ScheduleEventV1Response[]},
			AttendanceSessionSummaryV1Response[]
		];
		setScheduleEvents(eventsResponse.events);
		setTodaySessions(enrichSessions(summaries, eventsResponse.events));
		setScheduleStatus("ready");
	}, [clubDates, handleFailure, service]);

	const loadGroups = useCallback(async () => {
		setGroupsStatus("loading");
		try {
			const page = await service.getGroupsV1({
				activity_status: "active",
				sort: "members_desc",
				limit: 3,
				offset: 0
			});
			setGroups({total: page.total, top: page.groups});
			setGroupsStatus("ready");
		} catch (error) {
			if (handleFailure(error)) return;
			setGroupsStatus("error");
			setGroups(null);
		}
	}, [handleFailure, service]);

	const loadAttention = useCallback(async () => {
		setAttentionStatus("loading");
		const {yesterday} = clubDates;
		const results = await Promise.allSettled([
			service.getPaymentsOverviewV1({}),
			service.getAttendanceSessionsSummaryV1(yesterday)
		]);
		if (results.some(r => r.status === "rejected" && handleFailure((r as PromiseRejectedResult).reason))) {
			return;
		}
		const rejected = results.find(r => r.status === "rejected");
		if (rejected) {
			setAttentionStatus("error");
			setPaymentsOverview(null);
			setYesterdayUnclosed([]);
			return;
		}
		const [overview, yesterdaySessions] = results.map(r => (r as PromiseFulfilledResult<unknown>).value) as [
			GetPaymentsOverviewV1Response,
			AttendanceSessionSummaryV1Response[]
		];
		const unclosed = yesterdaySessions.filter(
			row => !row.cancelled && row.session_phase === "completed" && row.unmarked > 0
		);
		setPaymentsOverview(overview);
		setYesterdayUnclosed(unclosed);
		setAttentionStatus("ready");
	}, [clubDates, handleFailure, service]);

	const loadBirthdays = useCallback(async () => {
		setBirthdaysStatus("loading");
		try {
			const response = await service.getDashboardBirthdaysV1();
			setBirthdays(response.items);
			setBirthdaysFromDate(response.from_date);
			setBirthdaysToDate(response.to_date);
			setBirthdaysStatus("ready");
		} catch (error) {
			if (handleFailure(error)) return;
			setBirthdaysStatus("error");
			setBirthdays(null);
			setBirthdaysFromDate(null);
			setBirthdaysToDate(null);
		}
	}, [handleFailure, service]);

	useEffect(() => {
		void loadKpi();
		void loadSchedule();
		void loadGroups();
		void loadAttention();
		void loadBirthdays();
	}, [loadAttention, loadBirthdays, loadGroups, loadKpi, loadSchedule]);

	return {
		clubDates,
		kpiStatus,
		kpi,
		scheduleStatus,
		todaySessions,
		scheduleEvents,
		groupsStatus,
		groups,
		attentionStatus,
		paymentsOverview,
		yesterdayUnclosed,
		birthdaysStatus,
		birthdays,
		birthdaysFromDate,
		birthdaysToDate,
		retryKpi: () => void loadKpi(),
		retrySchedule: () => void loadSchedule(),
		retryGroups: () => void loadGroups(),
		retryAttention: () => void loadAttention(),
		retryBirthdays: () => void loadBirthdays(),
		onUnauthorized
	};
};