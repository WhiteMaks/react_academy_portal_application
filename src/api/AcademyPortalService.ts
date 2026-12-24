import GetMicroserviceV1Response from "./models/microservice/GetMicroserviceV1Response";
import PostUserTokenV1Response from "./models/user/PostUserTokenV1Response";
import PostUserTokenV1Request from "./models/user/PostUserTokenV1Request";
import GetUserV1Response from "./models/user/GetUserV1Response";
import {ApiError} from "./ApiError";
import PostUserV1Request from "./models/user/PostUserV1Request";
import PostUserV1Response from "./models/user/PostUserV1Response";
import GetAthletesV1Response from "./models/athlete/GetAthletesV1Response";
import GetAthleteLinkedAthletesV1Response from "./models/athlete/GetAthleteLinkedAthletesV1Response";
import PostAthleteLinkedAthleteV1Request from "./models/athlete/PostAthleteLinkedAthleteV1Request";
import LinkedAthleteV1Response from "./models/athlete/LinkedAthleteV1Response";
import type {TariffOverrideV1} from "./models/TariffOverrideV1";
import AthleteV1Response from "./models/athlete/AthleteV1Response";
import PostAthleteV1Request from "./models/athlete/PostAthleteV1Request";
import PutAthleteV1Request from "./models/athlete/PutAthleteV1Request";
import GetCoachesV1Response from "./models/coach/GetCoachesV1Response";
import CoachV1Response from "./models/coach/CoachV1Response";
import PostCoachV1Request from "./models/coach/PostCoachV1Request";
import PutCoachV1Request from "./models/coach/PutCoachV1Request";
import GetBranchesV1Response from "./models/branch/GetBranchesV1Response";
import BranchV1Response from "./models/branch/BranchV1Response";
import PostBranchV1Request from "./models/branch/PostBranchV1Request";
import PutBranchV1Request from "./models/branch/PutBranchV1Request";
import GetBranchHallsV1Response from "./models/hall/GetBranchHallsV1Response";
import HallV1Response from "./models/hall/HallV1Response";
import PostHallV1Request from "./models/hall/PostHallV1Request";
import PutHallV1Request from "./models/hall/PutHallV1Request";
import GetGroupsV1Response from "./models/group/GetGroupsV1Response";
import GroupV1Response from "./models/group/GroupV1Response";
import PostGroupV1Request from "./models/group/PostGroupV1Request";
import PutGroupV1Request from "./models/group/PutGroupV1Request";
import GetGroupMembersV1Response from "./models/group/GetGroupMembersV1Response";
import PostGroupMemberV1Request from "./models/group/PostGroupMemberV1Request";
import GetGroupScheduleRulesV1Response from "./models/group/GetGroupScheduleRulesV1Response";
import PostGroupScheduleRuleV1Request from "./models/group/PostGroupScheduleRuleV1Request";
import PutGroupScheduleRuleV1Request from "./models/group/PutGroupScheduleRuleV1Request";
import GroupScheduleRuleV1Response from "./models/group/GroupScheduleRuleV1Response";
import GetScheduleEventsV1Response from "./models/schedule/GetScheduleEventsV1Response";
import GetScheduleFilterOptionsV1Response from "./models/schedule/GetScheduleFilterOptionsV1Response";
import ScheduleEventV1Response from "./models/schedule/ScheduleEventV1Response";
import ScheduleFilterBranchOptionV1 from "./models/schedule/ScheduleFilterBranchOptionV1";
import ScheduleFilterCoachOptionV1 from "./models/schedule/ScheduleFilterCoachOptionV1";
import ScheduleFilterGroupOptionV1 from "./models/schedule/ScheduleFilterGroupOptionV1";
import ScheduleFilterHallOptionV1 from "./models/schedule/ScheduleFilterHallOptionV1";
import AttendanceSessionSummaryV1Response from "./models/attendance/AttendanceSessionSummaryV1Response";
import GetGroupAttendanceV1Response from "./models/attendance/GetGroupAttendanceV1Response";
import PutGroupAttendanceV1Request from "./models/attendance/PutGroupAttendanceV1Request";
import GetPaymentsOverviewV1Response from "./models/payments/GetPaymentsOverviewV1Response";
import PaymentOverviewAthleteV1 from "./models/payments/PaymentOverviewAthleteV1";
import PostPaymentRecordV1Request from "./models/payments/PostPaymentRecordV1Request";
import PaymentRecordV1Response from "./models/payments/PaymentRecordV1Response";
import AthleteBillingProfileV1Response from "./models/payments/AthleteBillingProfileV1Response";
import PatchAthleteBillingProfileV1Request from "./models/payments/PatchAthleteBillingProfileV1Request";
import GroupPricingV1Response from "./models/payments/GroupPricingV1Response";
import PutGroupPricingV1Request from "./models/payments/PutGroupPricingV1Request";
import AthleteFamilyContextV1Response from "./models/payments/AthleteFamilyContextV1Response";
import GetAthleteBillingV1Response from "./models/payments/GetAthleteBillingV1Response";
import AthletePaymentRecordV1 from "./models/payments/AthletePaymentRecordV1";
import AthleteSubscriptionV1 from "./models/payments/AthleteSubscriptionV1";
import GetSpecializationsV1Response from "./models/specialization/GetSpecializationsV1Response";
import SpecializationV1Response from "./models/specialization/SpecializationV1Response";
import PostSpecializationV1Request from "./models/specialization/PostSpecializationV1Request";
import PutSpecializationV1Request from "./models/specialization/PutSpecializationV1Request";
import GroupMemberV1Response from "./models/group/GroupMemberV1Response";
import GetGroupTrainingSessionsV1Response from "./models/group/GetGroupTrainingSessionsV1Response";
import GroupTrainingSessionV1Response from "./models/group/GroupTrainingSessionV1Response";
import PostGroupTrainingSessionsCancelV1Request from "./models/group/PostGroupTrainingSessionsCancelV1Request";
import PostGroupTrainingSessionsRestoreV1Request from "./models/group/PostGroupTrainingSessionsRestoreV1Request";
import GetDashboardBirthdaysV1Response from "./models/dashboard/GetDashboardBirthdaysV1Response";
import DashboardBirthdayItemV1 from "./models/dashboard/DashboardBirthdayItemV1";
import {coalesceOptionalString, isOptionalNullableString} from "./optionalJsonField";

class AcademyPortalService {
	private static instance: AcademyPortalService | null = null;

	private readonly host: string;

	/** Схлопывает параллельные GET с одним URL (Strict Mode / несколько подписчиков). */
	private readonly inFlightReads = new Map<string, Promise<unknown>>();

	private readonly API: string = "/api";
	private readonly V1: string = "/v1";

	private readonly MICROSERVICE: string = this.API + "/microservice";
	private readonly MICROSERVICE_V1: string = this.MICROSERVICE + this.V1;

	private readonly USER: string = this.API + "/user";
	private readonly USER_V1: string = this.USER + this.V1;
	private readonly USER_TOKEN: string = this.USER + "/token";
	private readonly USER_TOKEN_V1: string = this.USER_TOKEN + this.V1;
	private readonly USER_ADMIN: string = this.USER + "/admin";
	private readonly USER_ADMIN_V1: string = this.USER_ADMIN + this.V1;

	private readonly ATHLETE: string = this.API + "/athlete";
	private readonly ATHLETE_V1: string = this.ATHLETE + this.V1;
	private readonly ATHLETES: string = this.API + "/athletes";
	private readonly ATHLETES_V1: string = this.ATHLETES + this.V1;

	private readonly COACH: string = this.API + "/coach";
	private readonly COACH_V1: string = this.COACH + this.V1;
	private readonly COACHES: string = this.API + "/coaches";
	private readonly COACHES_V1: string = this.COACHES + this.V1;

	private readonly BRANCH: string = this.API + "/branch";
	private readonly BRANCH_V1: string = this.BRANCH + this.V1;
	private readonly BRANCHES: string = this.API + "/branches";
	private readonly BRANCHES_V1: string = this.BRANCHES + this.V1;

	private readonly HALL: string = this.API + "/hall";
	private readonly HALL_V1: string = this.HALL + this.V1;
	private readonly HALLS: string = this.API + "/halls";
	private readonly HALLS_V1: string = this.HALLS + this.V1;

	private readonly GROUP: string = this.API + "/group";
	private readonly GROUP_V1: string = this.GROUP + this.V1;
	private readonly GROUPS: string = this.API + "/groups";
	private readonly GROUPS_V1: string = this.GROUPS + this.V1;

	private readonly SPECIALIZATION: string = this.API + "/specialization";
	private readonly SPECIALIZATION_V1: string = this.SPECIALIZATION + this.V1;
	private readonly SPECIALIZATIONS: string = this.API + "/specializations";
	private readonly SPECIALIZATIONS_V1: string = this.SPECIALIZATIONS + this.V1;

	private readonly SCHEDULE: string = this.API + "/schedule";
	private readonly SCHEDULE_V1: string = this.SCHEDULE + this.V1;

	private readonly ATTENDANCE: string = this.API + "/attendance";
	private readonly ATTENDANCE_V1: string = this.ATTENDANCE + this.V1;

	private readonly PAYMENTS: string = this.API + "/payments";
	private readonly PAYMENTS_V1: string = this.PAYMENTS + this.V1;

	private readonly DASHBOARD: string = this.API + "/dashboard";
	private readonly DASHBOARD_V1: string = this.DASHBOARD + this.V1;

	private constructor(host: string) {
		this.host = host;
	}

	public static getInstance(): AcademyPortalService {
		if (AcademyPortalService.instance != null) {
			return AcademyPortalService.instance;
		}

		const host = process.env.REACT_APP_SERVICE_HOST;

		AcademyPortalService.instance = new AcademyPortalService(host ? host : "");
		return AcademyPortalService.instance;
	}

	public async getMicroserviceV1(): Promise<GetMicroserviceV1Response> {
		const url = this.host + this.MICROSERVICE_V1;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET"});
		} catch {
			throw new ApiError("service");
		}

		if (!response.ok) {
			throw new ApiError("service", response.status);
		}

		try {
			const data: unknown = await response.json();
			if (!this.isRecord(data) || typeof data.readyToUse !== "boolean") {
				throw new ApiError("service", response.status);
			}
			return {readyToUse: data.readyToUse};
		} catch {
			throw new ApiError("service", response.status);
		}
	}

	public async postUserV1(request: PostUserV1Request): Promise<PostUserV1Response> {
		const url = this.host + this.USER_ADMIN_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}

		if (response.status === 404 || response.status === 400 || response.status === 409) {
			throw new ApiError("request", response.status);
		}
		if (!response.ok) {
			throw new ApiError("service", response.status);
		}
		if (response.status !== 201) {
			throw new ApiError("service", response.status);
		}

		try {
			const data: unknown = await response.json();
			if (!this.isRecord(data) || typeof data.id !== "number" || !Number.isSafeInteger(data.id)) {
				throw new ApiError("service", response.status);
			}
			return {id: data.id};
		} catch {
			throw new ApiError("service", response.status);
		}
	}

	public async getUserV1(): Promise<GetUserV1Response> {
		const url = this.host + this.USER_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "GET",
				headers: this.generateHeaders()
			});
		} catch {
			throw new ApiError("service");
		}

		if (!response.ok) {
			throw new ApiError(response.status === 401 ? "unauthorized" : "service", response.status);
		}

		try {
			const data: unknown = await response.json();
			if (!this.isUserResponse(data)) {
				throw new ApiError("service", response.status);
			}
			return data;
		} catch {
			throw new ApiError("service", response.status);
		}
	}

	public async getAthletesV1(params: {
		q?: string;
		limit?: number;
		offset?: number;
		tariffOverride?: TariffOverrideV1;
	}): Promise<GetAthletesV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		if (params.tariffOverride) search.set("tariff_override", params.tariffOverride);
		const query = search.toString();
		const url = this.host + this.ATHLETES_V1 + (query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthletesListResponse(data)) throw new ApiError("service", response.status);
			return {
				...data,
				athletes: data.athletes.map(item => this.normalizeAthleteV1Response(item))
			};
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getAthleteV1(id: string): Promise<AthleteV1Response> {
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthleteResponse(data)) throw new ApiError("service", response.status);
			return this.normalizeAthleteV1Response(data);
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putAthleteV1(id: string, request: PutAthleteV1Request): Promise<AthleteV1Response> {
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthleteResponse(data)) throw new ApiError("service", response.status);
			return this.normalizeAthleteV1Response(data);
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getAthleteLinkedPeerCandidatesV1(
		athleteId: string,
		params: {q?: string; limit?: number; offset?: number}
	): Promise<GetAthletesV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url =
			`${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/linked-athletes/candidates/v1` +
			(query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthletesListResponse(data)) throw new ApiError("service", response.status);
			return {
				...data,
				athletes: data.athletes.map(item => this.normalizeAthleteV1Response(item))
			};
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getLinkedAthletes(athleteId: string): Promise<GetAthleteLinkedAthletesV1Response> {
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/linked-athletes`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthleteLinkedAthletesResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async linkAthlete(athleteId: string, request: PostAthleteLinkedAthleteV1Request): Promise<void> {
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/linked-athletes`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
	}

	public async unlinkAthlete(athleteId: string, linkedAthleteId: string): Promise<void> {
		const url =
			`${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/linked-athletes/` +
			`${encodeURIComponent(linkedAthleteId)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "DELETE", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
	}

	public async getAthleteFamilyContextV1(
		athleteId: string,
		params: {months?: number} = {}
	): Promise<AthleteFamilyContextV1Response> {
		const search = new URLSearchParams();
		if (params.months !== undefined && params.months > 0) {
			search.set("months", String(params.months));
		}
		const query = search.toString();
		const url =
			`${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/family-context` +
			(query ? `?${query}` : "");
		return this.coalesceGet(url, async () => {
			let response: Response;
			try {
				response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
			} catch {
				throw new ApiError("service");
			}
			if (response.status === 401) throw new ApiError("unauthorized", response.status);
			if (response.status === 403) throw new ApiError("forbidden", response.status);
			if (response.status === 404) throw new ApiError("notFound", response.status);
			if (!response.ok) throw new ApiError("service", response.status);
			try {
				const data: unknown = await response.json();
				if (!this.isAthleteFamilyContextResponse(data)) throw new ApiError("service", response.status);
				return data;
			} catch (error) {
				if (error instanceof ApiError) throw error;
				throw new ApiError("service", response.status);
			}
		});
	}

	public async getCoachesV1(params: {q?: string; limit?: number; offset?: number}): Promise<GetCoachesV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url = this.host + this.COACHES_V1 + (query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isCoachesListResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getCoachV1(id: string): Promise<CoachV1Response> {
		const url = `${this.host}${this.COACHES_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isCoachResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putCoachV1(id: string, request: PutCoachV1Request): Promise<CoachV1Response> {
		const url = `${this.host}${this.COACHES_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isCoachResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getBranchesV1(params: {q?: string; limit?: number; offset?: number}): Promise<GetBranchesV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url = this.host + this.BRANCHES_V1 + (query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isBranchesListResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getBranchV1(id: string): Promise<BranchV1Response> {
		const url = `${this.host}${this.BRANCHES_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isBranchResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putBranchV1(id: string, request: PutBranchV1Request): Promise<BranchV1Response> {
		const url = `${this.host}${this.BRANCHES_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isBranchResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postBranchV1(request: PostBranchV1Request): Promise<BranchV1Response> {
		const url = this.host + this.BRANCH_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isBranchResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getBranchHallsV1(
		branchId: string,
		params?: {q?: string; limit?: number; offset?: number}
	): Promise<GetBranchHallsV1Response> {
		const search = new URLSearchParams();
		if (params?.q?.trim()) search.set("q", params.q.trim());
		if (params?.limit !== undefined) search.set("limit", String(params.limit));
		if (params?.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url =
			`${this.host}${this.BRANCHES_V1}/${encodeURIComponent(branchId)}/halls${this.V1}` +
			(query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isBranchHallsListResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getHallV1(id: string): Promise<HallV1Response> {
		const url = `${this.host}${this.HALLS_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isHallResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putHallV1(id: string, request: PutHallV1Request): Promise<HallV1Response> {
		const url = `${this.host}${this.HALLS_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) {
			const message = await this.readErrorMessage(response);
			throw new ApiError("request", response.status, message);
		}
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isHallResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postHallV1(request: PostHallV1Request): Promise<HallV1Response> {
		const url = this.host + this.HALL_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isHallResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getSpecializationsV1(params: {
		q?: string;
		activity_status?: string;
		include_archived?: boolean;
		limit?: number;
		offset?: number;
	}): Promise<GetSpecializationsV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.activity_status?.trim()) search.set("activity_status", params.activity_status.trim());
		if (params.include_archived !== undefined) {
			search.set("include_archived", params.include_archived ? "true" : "false");
		}
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url = this.host + this.SPECIALIZATIONS_V1 + (query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isSpecializationsListResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getSpecializationV1(id: string): Promise<SpecializationV1Response> {
		const url = `${this.host}${this.SPECIALIZATIONS_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isSpecializationResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postSpecializationV1(request: PostSpecializationV1Request): Promise<SpecializationV1Response> {
		const url = this.host + this.SPECIALIZATION_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isSpecializationResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putSpecializationV1(
		id: string,
		request: PutSpecializationV1Request
	): Promise<SpecializationV1Response> {
		const url = `${this.host}${this.SPECIALIZATIONS_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isSpecializationResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getGroupsV1(params: {
		q?: string;
		coach_id?: number;
		hall_id?: number;
		specialization_id?: number;
		activity_status?: string;
		sort?: "name" | "members_desc";
		limit?: number;
		offset?: number;
	}): Promise<GetGroupsV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.coach_id !== undefined) search.set("coach_id", String(params.coach_id));
		if (params.hall_id !== undefined) search.set("hall_id", String(params.hall_id));
		if (params.specialization_id !== undefined) {
			search.set("specialization_id", String(params.specialization_id));
		}
		if (params.activity_status?.trim()) search.set("activity_status", params.activity_status.trim());
		if (params.sort) search.set("sort", params.sort);
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url = this.host + this.GROUPS_V1 + (query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupsListResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getGroupV1(id: string): Promise<GroupV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postGroupV1(request: PostGroupV1Request): Promise<GroupV1Response> {
		const url = this.host + this.GROUP_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putGroupV1(id: string, request: PutGroupV1Request): Promise<GroupV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(id)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getGroupMemberCandidatesV1(
		groupId: number | string,
		params: {q?: string; limit?: number; offset?: number}
	): Promise<GetAthletesV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
		const query = search.toString();
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(String(groupId))}/members/candidates/v1` +
			(query ? `?${query}` : "");
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthletesListResponse(data)) throw new ApiError("service", response.status);
			return {
				...data,
				athletes: data.athletes.map(item => this.normalizeAthleteV1Response(item))
			};
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getGroupMembersV1(groupId: string): Promise<GetGroupMembersV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/members/v1`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupMembersResponse(data)) throw new ApiError("service", response.status);
			return {
				members: data.members.map(member => this.normalizeGroupMemberV1Response(member))
			};
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postGroupMemberV1(groupId: string, request: PostGroupMemberV1Request): Promise<void> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/members/v1`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
	}

	public async deleteGroupMemberV1(groupId: string, athleteId: string): Promise<void> {
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/members/v1/` +
			`${encodeURIComponent(athleteId)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "DELETE", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
	}

	public async getGroupTrainingSessionsV1(
		groupId: string,
		params: {from: string; to: string}
	): Promise<GetGroupTrainingSessionsV1Response> {
		const search = new URLSearchParams();
		search.set("from", params.from);
		search.set("to", params.to);
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/sessions/v1?${search.toString()}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupTrainingSessionsListResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async cancelGroupTrainingSessionsV1(
		groupId: string,
		request: PostGroupTrainingSessionsCancelV1Request
	): Promise<void> {
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/sessions/v1/cancel`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
	}

	public async restoreGroupTrainingSessionsV1(
		groupId: string,
		request: PostGroupTrainingSessionsRestoreV1Request
	): Promise<void> {
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/sessions/v1/restore`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
	}

	public async getGroupScheduleRulesV1(groupId: string): Promise<GetGroupScheduleRulesV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/schedule-rules/v1`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupScheduleRulesResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postGroupScheduleRuleV1(
		groupId: string,
		request: PostGroupScheduleRuleV1Request
	): Promise<GroupScheduleRuleV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/schedule-rules/v1`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupScheduleRuleResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putGroupScheduleRuleV1(
		groupId: string,
		ruleId: string,
		request: PutGroupScheduleRuleV1Request
	): Promise<GroupScheduleRuleV1Response> {
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/schedule-rules/v1/` +
			`${encodeURIComponent(ruleId)}`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupScheduleRuleResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getAttendanceSessionsSummaryV1(
		occurrenceDate: string
	): Promise<AttendanceSessionSummaryV1Response[]> {
		const search = new URLSearchParams();
		search.set("occurrence_date", occurrenceDate);
		const url = `${this.host}${this.ATTENDANCE_V1}/sessions-summary?${search.toString()}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAttendanceSessionsSummaryList(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getGroupAttendanceV1(groupId: string, sessionId: number): Promise<GetGroupAttendanceV1Response> {
		const search = new URLSearchParams();
		search.set("session_id", String(sessionId));
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/attendance/v1?${search.toString()}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupAttendanceResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putGroupAttendanceV1(
		groupId: string,
		request: PutGroupAttendanceV1Request
	): Promise<GetGroupAttendanceV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/attendance/v1`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupAttendanceResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getDashboardBirthdaysV1(params: {
		window_days?: number;
		anchor_date?: string;
	} = {}): Promise<GetDashboardBirthdaysV1Response> {
		const search = new URLSearchParams();
		if (params.window_days !== undefined) search.set("window_days", String(params.window_days));
		if (params.anchor_date) search.set("anchor_date", params.anchor_date);
		const qs = search.toString();
		const url = `${this.host}${this.DASHBOARD_V1}/birthdays${qs ? `?${qs}` : ""}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isDashboardBirthdaysResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getPaymentsOverviewV1(params: {
		q?: string;
		billing_mode?: string;
		include_inactive?: boolean;
	}): Promise<GetPaymentsOverviewV1Response> {
		const search = new URLSearchParams();
		if (params.q) search.set("q", params.q);
		if (params.billing_mode) search.set("billing_mode", params.billing_mode);
		if (params.include_inactive) search.set("include_inactive", "true");
		const qs = search.toString();
		const url = `${this.host}${this.PAYMENTS_V1}/overview${qs ? `?${qs}` : ""}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isPaymentsOverviewResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postPaymentRecordV1(request: PostPaymentRecordV1Request): Promise<PaymentRecordV1Response> {
		const url = `${this.host}${this.PAYMENTS_V1}/records`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isPaymentRecordResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getAthleteBillingV1(
		athleteId: string,
		params?: {payment_limit?: number}
	): Promise<GetAthleteBillingV1Response> {
		const search = new URLSearchParams();
		if (params?.payment_limit != null) search.set("payment_limit", String(params.payment_limit));
		const qs = search.toString();
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/billing${qs ? `?${qs}` : ""}`;
		return this.coalesceGet(url, async () => {
			let response: Response;
			try {
				response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
			} catch {
				throw new ApiError("service");
			}
			if (response.status === 401) throw new ApiError("unauthorized", response.status);
			if (response.status === 403) throw new ApiError("forbidden", response.status);
			if (response.status === 404) throw new ApiError("notFound", response.status);
			if (!response.ok) throw new ApiError("service", response.status);
			try {
				const data: unknown = await response.json();
				if (!this.isAthleteBillingResponse(data)) throw new ApiError("service", response.status);
				return data;
			} catch (error) {
				if (error instanceof ApiError) throw error;
				throw new ApiError("service", response.status);
			}
		});
	}

	public async getAthleteBillingProfileV1(athleteId: string): Promise<AthleteBillingProfileV1Response> {
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/billing-profile`;
		return this.coalesceGet(url, async () => {
			let response: Response;
			try {
				response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
			} catch {
				throw new ApiError("service");
			}
			if (response.status === 401) throw new ApiError("unauthorized", response.status);
			if (response.status === 403) throw new ApiError("forbidden", response.status);
			if (response.status === 404) throw new ApiError("notFound", response.status);
			if (!response.ok) throw new ApiError("service", response.status);
			try {
				const data: unknown = await response.json();
				if (!this.isAthleteBillingProfileResponse(data)) throw new ApiError("service", response.status);
				return data;
			} catch (error) {
				if (error instanceof ApiError) throw error;
				throw new ApiError("service", response.status);
			}
		});
	}

	public async patchAthleteBillingProfileV1(
		athleteId: string,
		request: PatchAthleteBillingProfileV1Request
	): Promise<AthleteBillingProfileV1Response> {
		const url = `${this.host}${this.ATHLETES_V1}/${encodeURIComponent(athleteId)}/billing-profile`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PATCH",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthleteBillingProfileResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getGroupPricingV1(groupId: string): Promise<GroupPricingV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/pricing`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupPricingResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async putGroupPricingV1(groupId: string, request: PutGroupPricingV1Request): Promise<GroupPricingV1Response> {
		const url = `${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/pricing`;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "PUT",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isGroupPricingResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getScheduleFilterOptionsV1(params: {
		include_inactive_groups?: boolean;
	}): Promise<GetScheduleFilterOptionsV1Response> {
		const search = new URLSearchParams();
		search.set("include_inactive_groups", params.include_inactive_groups ? "true" : "false");
		const url = `${this.host}${this.SCHEDULE_V1}/filter-options?${search.toString()}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isScheduleFilterOptionsResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async getScheduleEventsV1(params: {
		from: string;
		to: string;
		branch_id?: number;
		hall_id?: number;
		coach_id?: number;
		activity_status?: "active" | "inactive";
	}): Promise<GetScheduleEventsV1Response> {
		const search = new URLSearchParams();
		search.set("from", params.from);
		search.set("to", params.to);
		if (params.branch_id !== undefined) search.set("branch_id", String(params.branch_id));
		if (params.hall_id !== undefined) search.set("hall_id", String(params.hall_id));
		if (params.coach_id !== undefined) search.set("coach_id", String(params.coach_id));
		if (params.activity_status !== undefined) search.set("activity_status", params.activity_status);
		const url = `${this.host}${this.SCHEDULE_V1}/events?${search.toString()}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "GET", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isScheduleEventsResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async deleteGroupScheduleRuleV1(groupId: string, ruleId: string): Promise<void> {
		const url =
			`${this.host}${this.GROUPS_V1}/${encodeURIComponent(groupId)}/schedule-rules/v1/` +
			`${encodeURIComponent(ruleId)}`;
		let response: Response;
		try {
			response = await fetch(url, {method: "DELETE", headers: this.generateHeaders()});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 404) throw new ApiError("notFound", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
	}

	public async postCoachV1(request: PostCoachV1Request): Promise<CoachV1Response> {
		const url = this.host + this.COACH_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isCoachResponse(data)) throw new ApiError("service", response.status);
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postAthleteV1(request: PostAthleteV1Request): Promise<AthleteV1Response> {
		const url = this.host + this.ATHLETE_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json", ...this.generateHeaders()},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}
		if (response.status === 401) throw new ApiError("unauthorized", response.status);
		if (response.status === 403) throw new ApiError("forbidden", response.status);
		if (response.status === 409) throw new ApiError("conflict", response.status);
		if (response.status === 400) throw new ApiError("request", response.status);
		if (!response.ok) throw new ApiError("service", response.status);
		if (response.status !== 201) throw new ApiError("service", response.status);
		try {
			const data: unknown = await response.json();
			if (!this.isAthleteResponse(data)) throw new ApiError("service", response.status);
			return this.normalizeAthleteV1Response(data);
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
	}

	public async postUserTokenV1(request: PostUserTokenV1Request): Promise<PostUserTokenV1Response> {
		const url = this.host + this.USER_TOKEN_V1;
		let response: Response;
		try {
			response = await fetch(url, {
				method: "POST",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify(request)
			});
		} catch {
			throw new ApiError("service");
		}

		if (!response.ok) {
			if (response.status === 401) {
				throw new ApiError("credentials", response.status);
			}
			throw new ApiError(response.status >= 500 ? "service" : "request", response.status);
		}

		try {
			const data: unknown = await response.json();
			if (!this.isTokenResponse(data)) {
				throw new ApiError("service", response.status);
			}
			return data;
		} catch {
			throw new ApiError("service", response.status);
		}
	}

	private coalesceGet<T>(key: string, request: () => Promise<T>): Promise<T> {
		const pending = this.inFlightReads.get(key);
		if (pending) {
			return pending as Promise<T>;
		}
		const promise = request().finally(() => {
			if (this.inFlightReads.get(key) === promise) {
				this.inFlightReads.delete(key);
			}
		});
		this.inFlightReads.set(key, promise);
		return promise;
	}

	private generateHeaders(): Record<string, string> {
		const token = localStorage.getItem("token");
		return token ? {"Authorization": `Bearer ${token}`} : {};
	}

	private async readErrorMessage(response: Response): Promise<string | undefined> {
		try {
			const data: unknown = await response.json();
			if (this.isRecord(data) && typeof data.message === "string" && data.message.trim() !== "") {
				return data.message.trim();
			}
		} catch {
			/* ignore */
		}
		return undefined;
	}

	private isRecord(value: unknown): value is Record<string, unknown> {
		return typeof value === "object" && value !== null;
	}

	private normalizeAthleteV1Response(athlete: AthleteV1Response): AthleteV1Response {
		return {...athlete, phone: coalesceOptionalString(athlete.phone)};
	}

	private normalizeGroupMemberV1Response(member: GroupMemberV1Response): GroupMemberV1Response {
		return {...member, phone: coalesceOptionalString(member.phone)};
	}

	private isUserResponse(value: unknown): value is GetUserV1Response {
		return this.isRecord(value) && typeof value.id === "number" &&
			typeof value.username === "string" && typeof value.role === "string";
	}

	private isTokenResponse(value: unknown): value is PostUserTokenV1Response {
		return this.isRecord(value) && typeof value.token === "string" && value.token.length > 0;
	}

	private isAthleteBillingSummary(value: unknown): boolean {
		return (
			this.isRecord(value) &&
			typeof value.billing_mode === "string" &&
			typeof value.billing_mode_normalized === "string" &&
			typeof value.pricing_group_id === "number" &&
			typeof value.pricing_group_name === "string" &&
			typeof value.tariff_override === "string" &&
			typeof value.unit_amount_cents === "number" &&
			typeof value.amount_label === "string"
		);
	}

	private isAthleteResponse(value: unknown): value is AthleteV1Response {
		if (
			!this.isRecord(value) ||
			typeof value.id !== "number" ||
			typeof value.last_name !== "string" ||
			typeof value.first_name !== "string" ||
			typeof value.birth_date !== "string" ||
			!isOptionalNullableString(value.phone) ||
			typeof value.activity_status !== "string"
		) {
			return false;
		}
		if (value.billing_summary !== undefined && value.billing_summary !== null) {
			return this.isAthleteBillingSummary(value.billing_summary);
		}
		return true;
	}

	private isAthletesListResponse(value: unknown): value is GetAthletesV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.athletes)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.athletes.every(item => this.isAthleteResponse(item));
	}

	private isCoachSpecializationEmbed(value: unknown): boolean {
		return this.isRecord(value) && typeof value.id === "number" && typeof value.name === "string";
	}

	private isCoachResponse(value: unknown): value is CoachV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			typeof value.birth_date === "string" &&
			typeof value.phone === "string" &&
			Array.isArray(value.specialization_ids) &&
			value.specialization_ids.every((id: unknown) => typeof id === "number") &&
			Array.isArray(value.specializations) &&
			value.specializations.every(item => this.isCoachSpecializationEmbed(item)) &&
			typeof value.activity_status === "string";
	}

	private isCoachesListResponse(value: unknown): value is GetCoachesV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.coaches)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.coaches.every(item => this.isCoachResponse(item));
	}

	private isBranchResponse(value: unknown): value is BranchV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.address === "string" &&
			typeof value.activity_status === "string";
	}

	private isBranchesListResponse(value: unknown): value is GetBranchesV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.branches)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.branches.every(item => this.isBranchResponse(item));
	}

	private isHallResponse(value: unknown): value is HallV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.branch_id === "number" &&
			typeof value.name === "string" &&
			typeof value.activity_status === "string";
	}

	private isBranchHallsListResponse(value: unknown): value is GetBranchHallsV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.halls)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.halls.every(item => this.isHallResponse(item));
	}

	private isGroupCoachEmbed(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			typeof value.activity_status === "string";
	}

	private isGroupHallEmbed(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.activity_status === "string";
	}

	private isSpecializationResponse(value: unknown): value is SpecializationV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.activity_status === "string";
	}

	private isSpecializationsListResponse(value: unknown): value is GetSpecializationsV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.specializations)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.specializations.every(item => this.isSpecializationResponse(item));
	}

	private isGroupResponse(value: unknown): value is GroupV1Response {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.hall_id === "number" &&
			typeof value.specialization_id === "number" &&
			typeof value.specialization_name === "string" &&
			typeof value.specialization_archived === "boolean" &&
			typeof value.activity_status === "string" &&
			typeof value.members_count === "number" &&
			Array.isArray(value.coaches) &&
			value.coaches.length >= 1 &&
			value.coaches.every(item => this.isGroupCoachEmbed(item)) &&
			this.isGroupHallEmbed(value.hall)
		);
	}

	private isGroupsListResponse(value: unknown): value is GetGroupsV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.groups)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.groups.every(item => this.isGroupResponse(item));
	}

	private isGroupMemberResponse(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.athlete_id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			isOptionalNullableString(value.phone) &&
			isOptionalNullableString(value.patronymic) &&
			typeof value.birth_date === "string" &&
			typeof value.activity_status === "string";
	}

	private isGroupMembersResponse(value: unknown): value is GetGroupMembersV1Response {
		return this.isRecord(value) &&
			Array.isArray(value.members) &&
			value.members.every(item => this.isGroupMemberResponse(item));
	}

	private isGroupScheduleRuleResponse(value: unknown): value is GroupScheduleRuleV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.group_id === "number" &&
			typeof value.recurrence === "string" &&
			typeof value.start_time === "string" &&
			typeof value.end_time === "string";
	}

	private isGroupScheduleRulesResponse(value: unknown): value is GetGroupScheduleRulesV1Response {
		return this.isRecord(value) &&
			Array.isArray(value.rules) &&
			value.rules.every(item => this.isGroupScheduleRuleResponse(item));
	}

	private isGroupTrainingSessionCoachEmbed(value: unknown): boolean {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string"
		);
	}

	private isGroupTrainingSessionHallEmbed(value: unknown): boolean {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.branch_id === "number" &&
			typeof value.branch_name === "string"
		);
	}

	private isGroupTrainingSessionStatus(value: unknown): boolean {
		return value === "scheduled" || value === "cancelled";
	}

	private isGroupTrainingSessionResponse(value: unknown): value is GroupTrainingSessionV1Response {
		return (
			this.isRecord(value) &&
			typeof value.rule_id === "number" &&
			typeof value.occurrence_date === "string" &&
			typeof value.start_time === "string" &&
			typeof value.end_time === "string" &&
			this.isGroupTrainingSessionStatus(value.status) &&
			this.isGroupTrainingSessionHallEmbed(value.hall) &&
			Array.isArray(value.coaches) &&
			value.coaches.every(item => this.isGroupTrainingSessionCoachEmbed(item)) &&
			(value.session_id === undefined || typeof value.session_id === "number")
		);
	}

	private isGroupTrainingSessionsListResponse(value: unknown): value is GetGroupTrainingSessionsV1Response {
		return (
			this.isRecord(value) &&
			Array.isArray(value.sessions) &&
			value.sessions.every(item => this.isGroupTrainingSessionResponse(item)) &&
			typeof value.from === "string" &&
			typeof value.to === "string" &&
			typeof value.total === "number"
		);
	}

	private isScheduleEventCoachEmbed(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string";
	}

	private isScheduleEventHallEmbed(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.branch_id === "number" &&
			typeof value.branch_name === "string";
	}

	private isScheduleEventResponse(value: unknown): value is ScheduleEventV1Response {
		return (
			this.isRecord(value) &&
			typeof value.occurrence_date === "string" &&
			typeof value.start_time === "string" &&
			typeof value.end_time === "string" &&
			typeof value.group_id === "number" &&
			typeof value.group_name === "string" &&
			typeof value.rule_id === "number" &&
			typeof value.recurrence === "string" &&
			Array.isArray(value.coaches) &&
			value.coaches.length >= 1 &&
			value.coaches.every(item => this.isScheduleEventCoachEmbed(item)) &&
			this.isScheduleEventHallEmbed(value.hall) &&
			(value.cancelled === undefined || typeof value.cancelled === "boolean")
		);
	}

	private isScheduleFilterBranchOption(value: unknown): value is ScheduleFilterBranchOptionV1 {
		return this.isRecord(value) && typeof value.id === "number" && typeof value.name === "string";
	}

	private isScheduleFilterHallOption(value: unknown): value is ScheduleFilterHallOptionV1 {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.branch_id === "number" &&
			typeof value.name === "string" &&
			typeof value.branch_name === "string"
		);
	}

	private isScheduleFilterCoachOption(value: unknown): value is ScheduleFilterCoachOptionV1 {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.first_name === "string" &&
			typeof value.last_name === "string"
		);
	}

	private isScheduleFilterGroupOption(value: unknown): value is ScheduleFilterGroupOptionV1 {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.activity_status === "string"
		);
	}

	private isScheduleFilterOptionsResponse(value: unknown): value is GetScheduleFilterOptionsV1Response {
		return (
			this.isRecord(value) &&
			Array.isArray(value.branches) &&
			value.branches.every(item => this.isScheduleFilterBranchOption(item)) &&
			Array.isArray(value.halls) &&
			value.halls.every(item => this.isScheduleFilterHallOption(item)) &&
			Array.isArray(value.coaches) &&
			value.coaches.every(item => this.isScheduleFilterCoachOption(item)) &&
			Array.isArray(value.groups) &&
			value.groups.every(item => this.isScheduleFilterGroupOption(item))
		);
	}

	private isScheduleEventsResponse(value: unknown): value is GetScheduleEventsV1Response {
		return this.isRecord(value) &&
			Array.isArray(value.events) &&
			typeof value.from === "string" &&
			typeof value.to === "string" &&
			typeof value.total === "number" &&
			value.events.every(item => this.isScheduleEventResponse(item));
	}

	private isAttendanceSessionPhase(value: unknown): boolean {
		return (
			value === "completed" ||
			value === "in_progress" ||
			value === "upcoming" ||
			value === "cancelled"
		);
	}

	private isAttendanceSessionSummaryRow(value: unknown): value is AttendanceSessionSummaryV1Response {
		return this.isRecord(value) &&
			typeof value.session_id === "number" &&
			typeof value.group_id === "number" &&
			typeof value.title === "string" &&
			typeof value.hall_name === "string" &&
			typeof value.rule_id === "number" &&
			typeof value.occurrence_date === "string" &&
			typeof value.start_time === "string" &&
			typeof value.end_time === "string" &&
			typeof value.present === "number" &&
			typeof value.absent === "number" &&
			typeof value.sick === "number" &&
			typeof value.unmarked === "number" &&
			this.isAttendanceSessionPhase(value.session_phase) &&
			typeof value.cancelled === "boolean";
	}

	private isAttendanceSessionsSummaryList(value: unknown): value is AttendanceSessionSummaryV1Response[] {
		return Array.isArray(value) && value.every(item => this.isAttendanceSessionSummaryRow(item));
	}

	private isAttendanceMarkResponse(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.athlete_id === "number" &&
			typeof value.status === "string" &&
			typeof value.updated_at === "string";
	}

	private isPaymentAlertResponse(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.athlete_id === "number" &&
			typeof value.code === "string" &&
			typeof value.label === "string";
	}

	private isAttendanceWarningResponse(value: unknown): boolean {
		return this.isRecord(value) &&
			typeof value.athlete_id === "number" &&
			typeof value.code === "string" &&
			typeof value.message === "string";
	}

	private isGroupAttendanceResponse(value: unknown): value is GetGroupAttendanceV1Response {
		if (!this.isRecord(value) ||
			typeof value.group_id !== "number" ||
			typeof value.session_id !== "number" ||
			typeof value.rule_id !== "number" ||
			typeof value.occurrence_date !== "string" ||
			typeof value.start_time !== "string" ||
			typeof value.end_time !== "string" ||
			!Array.isArray(value.marks) ||
			!value.marks.every(item => this.isAttendanceMarkResponse(item))) {
			return false;
		}
		if (value.payment_alerts !== undefined &&
			(!Array.isArray(value.payment_alerts) ||
				!value.payment_alerts.every(item => this.isPaymentAlertResponse(item)))) {
			return false;
		}
		if (value.warnings !== undefined &&
			(!Array.isArray(value.warnings) ||
				!value.warnings.every(item => this.isAttendanceWarningResponse(item)))) {
			return false;
		}
		return true;
	}

	private isPaymentOverviewRow(value: unknown): value is PaymentOverviewAthleteV1 {
		return this.isRecord(value) &&
			typeof value.athlete_id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			typeof value.billing_mode === "string" &&
			typeof value.sessions_remaining === "number" &&
			typeof value.training_access_when_in_debt === "string" &&
			typeof value.active_batches_count === "number" &&
			typeof value.activity_status === "string";
	}

	private isPaymentsOverviewResponse(value: unknown): value is GetPaymentsOverviewV1Response {
		return this.isRecord(value) &&
			Array.isArray(value.sessions_low) &&
			Array.isArray(value.no_sessions) &&
			value.sessions_low.every(row => this.isPaymentOverviewRow(row)) &&
			value.no_sessions.every(row => this.isPaymentOverviewRow(row));
	}

	private isDashboardBirthdayItem(value: unknown): value is DashboardBirthdayItemV1 {
		if (!this.isRecord(value)) return false;
		const personKind = value.person_kind;
		if (personKind !== "athlete" && personKind !== "coach") return false;
		const relative = value.relative_label;
		if (
			relative !== undefined &&
			relative !== null &&
			relative !== "today" &&
			relative !== "yesterday" &&
			relative !== "tomorrow"
		) {
			return false;
		}
		return (
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			isOptionalNullableString(value.patronymic) &&
			typeof value.birth_date === "string" &&
			typeof value.occurrence_date === "string" &&
			typeof value.day_offset === "number" &&
			typeof value.turning_age === "number"
		);
	}

	private isDashboardBirthdaysResponse(value: unknown): value is GetDashboardBirthdaysV1Response {
		return (
			this.isRecord(value) &&
			typeof value.anchor_date === "string" &&
			typeof value.window_days === "number" &&
			typeof value.from_date === "string" &&
			typeof value.to_date === "string" &&
			Array.isArray(value.items) &&
			value.items.every(item => this.isDashboardBirthdayItem(item))
		);
	}

	private isPaymentRecordResponse(value: unknown): value is PaymentRecordV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.athlete_id === "number" &&
			typeof value.kind === "string" &&
			typeof value.amount_cents === "number" &&
			typeof value.paid_at === "string" &&
			typeof value.method === "string" &&
			typeof value.created_at === "string" &&
			typeof value.sessions_remaining_after === "number";
	}

	private isAthletePaymentRecordResponse(value: unknown): value is AthletePaymentRecordV1 {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.kind === "string" &&
			typeof value.amount_cents === "number" &&
			typeof value.paid_at === "string" &&
			typeof value.method === "string" &&
			typeof value.created_at === "string";
	}

	private isAthleteSubscriptionResponse(value: unknown): value is AthleteSubscriptionV1 {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.subscription_type === "string" &&
			typeof value.status === "string" &&
			typeof value.created_at === "string" &&
			typeof value.updated_at === "string";
	}

	private isAthleteBillingActivityResponse(value: unknown): value is import("./models/payments/AthleteBillingActivityV1").default {
		if (!this.isRecord(value) || typeof value.occurred_at !== "string" || typeof value.type !== "string") {
			return false;
		}
		if (value.type === "payment") {
			return typeof value.kind === "string";
		}
		if (value.type === "session_debit") {
			return typeof value.session_date === "string";
		}
		return false;
	}

	private isAthleteBillingResponse(value: unknown): value is GetAthleteBillingV1Response {
		return this.isRecord(value) &&
			typeof value.athlete_id === "number" &&
			typeof value.sessions_remaining === "number" &&
			Array.isArray(value.subscriptions) &&
			Array.isArray(value.payment_records) &&
			Array.isArray(value.activity) &&
			value.subscriptions.every(item => this.isAthleteSubscriptionResponse(item)) &&
			value.payment_records.every(item => this.isAthletePaymentRecordResponse(item)) &&
			value.activity.every(item => this.isAthleteBillingActivityResponse(item));
	}

	private isAthleteBillingProfileResponse(value: unknown): value is AthleteBillingProfileV1Response {
		if (
			!this.isRecord(value) ||
			typeof value.athlete_id !== "number" ||
			typeof value.billing_mode !== "string" ||
			typeof value.tariff_override !== "string" ||
			typeof value.is_exempt !== "boolean" ||
			typeof value.round_tariff_to_hundreds !== "boolean" ||
			typeof value.training_access_when_in_debt !== "string" ||
			typeof value.updated_at !== "string"
		) {
			return false;
		}
		if (value.pricing_group_options !== undefined) {
			if (!Array.isArray(value.pricing_group_options)) return false;
			if (
				!value.pricing_group_options.every(
					item =>
						this.isRecord(item) && typeof item.id === "number" && typeof item.name === "string"
				)
			) {
				return false;
			}
		}
		return true;
	}

	private isGroupPricingResponse(value: unknown): value is GroupPricingV1Response {
		return this.isRecord(value) &&
			typeof value.group_id === "number" &&
			typeof value.monthly_default_cents === "number" &&
			typeof value.session_default_cents === "number" &&
			typeof value.sessions_per_month === "number" &&
			typeof value.family_discount_cents === "number" &&
			typeof value.effective_from === "string" &&
			typeof value.updated_at === "string";
	}

	private isLinkedAthleteResponse(value: unknown): value is LinkedAthleteV1Response {
		return (
			this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.full_name === "string" &&
			typeof value.activity_status === "string"
		);
	}

	private isAthleteLinkedAthletesResponse(value: unknown): value is GetAthleteLinkedAthletesV1Response {
		return (
			this.isRecord(value) &&
			Array.isArray(value.linked_athletes) &&
			value.linked_athletes.every(item => this.isLinkedAthleteResponse(item))
		);
	}

	private isAthleteFamilyContextResponse(value: unknown): value is AthleteFamilyContextV1Response {
		return (
			this.isRecord(value) &&
			Array.isArray(value.member_ids) &&
			value.member_ids.every(id => typeof id === "number") &&
			typeof value.member_count === "number" &&
			typeof value.family_tariff_active === "boolean" &&
			typeof value.monthly_preview_cents === "number" &&
			typeof value.months_count === "number" &&
			typeof value.monthly_due_cents === "number" &&
			typeof value.monthly_default_cents === "number" &&
			typeof value.family_discount_cents === "number" &&
			typeof value.sessions_per_month === "number" &&
			typeof value.sessions_each_member === "number"
		);
	}
}

export default AcademyPortalService;