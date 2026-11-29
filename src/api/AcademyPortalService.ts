import GetMicroserviceV1Response from "./models/microservice/GetMicroserviceV1Response";
import PostUserTokenV1Response from "./models/user/PostUserTokenV1Response";
import PostUserTokenV1Request from "./models/user/PostUserTokenV1Request";
import GetUserV1Response from "./models/user/GetUserV1Response";
import {ApiError} from "./ApiError";
import PostUserV1Request from "./models/user/PostUserV1Request";
import PostUserV1Response from "./models/user/PostUserV1Response";
import GetAthletesV1Response from "./models/athlete/GetAthletesV1Response";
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
import ScheduleEventV1Response from "./models/schedule/ScheduleEventV1Response";
import AttendanceSessionSummaryV1Response from "./models/attendance/AttendanceSessionSummaryV1Response";
import GetGroupAttendanceV1Response from "./models/attendance/GetGroupAttendanceV1Response";
import PutGroupAttendanceV1Request from "./models/attendance/PutGroupAttendanceV1Request";

class AcademyPortalService {
	private static instance: AcademyPortalService | null = null;

	private readonly host: string;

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

	private readonly SCHEDULE: string = this.API + "/schedule";
	private readonly SCHEDULE_V1: string = this.SCHEDULE + this.V1;

	private readonly ATTENDANCE: string = this.API + "/attendance";
	private readonly ATTENDANCE_V1: string = this.ATTENDANCE + this.V1;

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

	public async getAthletesV1(params: {q?: string; limit?: number; offset?: number}): Promise<GetAthletesV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.limit !== undefined) search.set("limit", String(params.limit));
		if (params.offset !== undefined) search.set("offset", String(params.offset));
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
			return data;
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
			return data;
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
			return data;
		} catch (error) {
			if (error instanceof ApiError) throw error;
			throw new ApiError("service", response.status);
		}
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

	public async getGroupsV1(params: {
		q?: string;
		coach_id?: number;
		hall_id?: number;
		activity_status?: string;
		limit?: number;
		offset?: number;
	}): Promise<GetGroupsV1Response> {
		const search = new URLSearchParams();
		if (params.q?.trim()) search.set("q", params.q.trim());
		if (params.coach_id !== undefined) search.set("coach_id", String(params.coach_id));
		if (params.hall_id !== undefined) search.set("hall_id", String(params.hall_id));
		if (params.activity_status?.trim()) search.set("activity_status", params.activity_status.trim());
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
			return data;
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
			return data;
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

	private isUserResponse(value: unknown): value is GetUserV1Response {
		return this.isRecord(value) && typeof value.id === "number" &&
			typeof value.username === "string" && typeof value.role === "string";
	}

	private isTokenResponse(value: unknown): value is PostUserTokenV1Response {
		return this.isRecord(value) && typeof value.token === "string" && value.token.length > 0;
	}

	private isAthleteResponse(value: unknown): value is AthleteV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			typeof value.birth_date === "string" &&
			typeof value.phone === "string" &&
			typeof value.activity_status === "string";
	}

	private isAthletesListResponse(value: unknown): value is GetAthletesV1Response {
		if (!this.isRecord(value) || !Array.isArray(value.athletes)) return false;
		return typeof value.total === "number" &&
			typeof value.limit === "number" &&
			typeof value.offset === "number" &&
			value.athletes.every(item => this.isAthleteResponse(item));
	}

	private isCoachResponse(value: unknown): value is CoachV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.last_name === "string" &&
			typeof value.first_name === "string" &&
			typeof value.birth_date === "string" &&
			typeof value.phone === "string" &&
			typeof value.specialization === "string" &&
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

	private isGroupResponse(value: unknown): value is GroupV1Response {
		return this.isRecord(value) &&
			typeof value.id === "number" &&
			typeof value.name === "string" &&
			typeof value.coach_id === "number" &&
			typeof value.hall_id === "number" &&
			typeof value.activity_status === "string" &&
			typeof value.members_count === "number" &&
			this.isGroupCoachEmbed(value.coach) &&
			this.isGroupHallEmbed(value.hall);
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
			typeof value.phone === "string" &&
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
		return this.isRecord(value) &&
			typeof value.occurrence_date === "string" &&
			typeof value.start_time === "string" &&
			typeof value.end_time === "string" &&
			typeof value.group_id === "number" &&
			typeof value.group_name === "string" &&
			typeof value.rule_id === "number" &&
			typeof value.recurrence === "string" &&
			this.isScheduleEventCoachEmbed(value.coach) &&
			this.isScheduleEventHallEmbed(value.hall);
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
		return value === "completed" || value === "in_progress" || value === "upcoming";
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
			this.isAttendanceSessionPhase(value.session_phase);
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

	private isGroupAttendanceResponse(value: unknown): value is GetGroupAttendanceV1Response {
		return this.isRecord(value) &&
			typeof value.group_id === "number" &&
			typeof value.session_id === "number" &&
			typeof value.rule_id === "number" &&
			typeof value.occurrence_date === "string" &&
			typeof value.start_time === "string" &&
			typeof value.end_time === "string" &&
			Array.isArray(value.marks) &&
			value.marks.every(item => this.isAttendanceMarkResponse(item));
	}
}

export default AcademyPortalService;