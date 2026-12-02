import {createAsyncThunk, createSlice, PayloadAction} from "@reduxjs/toolkit";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {ApiErrorKind, ApiFailure, toApiFailure} from "../../../api/ApiError";
import GetGroupsV1Response from "../../../api/models/group/GetGroupsV1Response";
import GroupV1Response from "../../../api/models/group/GroupV1Response";
import PostGroupV1Request from "../../../api/models/group/PostGroupV1Request";
import PutGroupV1Request from "../../../api/models/group/PutGroupV1Request";
import GetGroupMembersV1Response from "../../../api/models/group/GetGroupMembersV1Response";
import PostGroupMemberV1Request from "../../../api/models/group/PostGroupMemberV1Request";
import GetGroupScheduleRulesV1Response from "../../../api/models/group/GetGroupScheduleRulesV1Response";
import PostGroupScheduleRuleV1Request from "../../../api/models/group/PostGroupScheduleRuleV1Request";
import PutGroupScheduleRuleV1Request from "../../../api/models/group/PutGroupScheduleRuleV1Request";
import GroupScheduleRuleV1Response from "../../../api/models/group/GroupScheduleRuleV1Response";
import {GROUPS_LIST_DEFAULT_LIMIT} from "../../../api/constants/groupFieldLimits";

const LIST_LIMIT = GROUPS_LIST_DEFAULT_LIMIT;

export interface GroupsListParams {
	q: string;
	offset: number;
	coach_id?: number;
	hall_id?: number;
	specialization_id?: number;
	activity_status?: string;
}

interface GroupsState {
	list: GroupV1Response[];
	total: number;
	limit: number;
	offset: number;
	query: string;
	listLoading: boolean;
	listErrorKind?: ApiErrorKind;
	listRequestId?: string;
	createLoading: boolean;
	createErrorKind?: ApiErrorKind;
	detail?: GroupV1Response;
	detailLoading: boolean;
	detailErrorKind?: ApiErrorKind;
	updateLoading: boolean;
	updateErrorKind?: ApiErrorKind;
	members: GetGroupMembersV1Response["members"];
	membersLoading: boolean;
	membersErrorKind?: ApiErrorKind;
	membersGroupId?: number;
	addMemberLoading: boolean;
	removeMemberLoading: boolean;
	scheduleRules: GroupScheduleRuleV1Response[];
	scheduleLoading: boolean;
	scheduleErrorKind?: ApiErrorKind;
	scheduleGroupId?: number;
	createRuleLoading: boolean;
	updateRuleLoading: boolean;
	deleteRuleLoading: boolean;
}

const initialState: GroupsState = {
	list: [],
	total: 0,
	limit: LIST_LIMIT,
	offset: 0,
	query: "",
	listLoading: false,
	createLoading: false,
	detailLoading: false,
	updateLoading: false,
	members: [],
	membersLoading: false,
	addMemberLoading: false,
	removeMemberLoading: false,
	scheduleRules: [],
	scheduleLoading: false,
	createRuleLoading: false,
	updateRuleLoading: false,
	deleteRuleLoading: false
};

const service = AcademyPortalService.getInstance();

export const fetchGroups = createAsyncThunk<GetGroupsV1Response, GroupsListParams, {rejectValue: ApiFailure}>(
	"groups/list",
	async (params, {rejectWithValue}) => {
		try {
			return await service.getGroupsV1({
				q: params.q || undefined,
				coach_id: params.coach_id,
				hall_id: params.hall_id,
				specialization_id: params.specialization_id,
				activity_status: params.activity_status,
				limit: LIST_LIMIT,
				offset: params.offset
			});
		} catch (error) {
			return rejectWithValue(toApiFailure(error));
		}
	}
);

export const fetchGroupDetail = createAsyncThunk<GroupV1Response, string, {rejectValue: ApiFailure}>(
	"groups/detail",
	async (id, {rejectWithValue}) => {
		try {
			return await service.getGroupV1(id);
		} catch (error) {
			return rejectWithValue(toApiFailure(error));
		}
	}
);

export const putGroupV1 = createAsyncThunk<
	GroupV1Response,
	{id: string; body: PutGroupV1Request},
	{rejectValue: ApiFailure}
>("groups/update", async ({id, body}, {rejectWithValue}) => {
	try {
		return await service.putGroupV1(id, body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const createGroup = createAsyncThunk<GroupV1Response, PostGroupV1Request, {rejectValue: ApiFailure}>(
	"groups/create",
	async (body, {rejectWithValue}) => {
		try {
			return await service.postGroupV1(body);
		} catch (error) {
			return rejectWithValue(toApiFailure(error));
		}
	}
);

export const fetchGroupMembers = createAsyncThunk<
	GetGroupMembersV1Response,
	string,
	{rejectValue: ApiFailure}
>("groups/members/list", async (groupId, {rejectWithValue}) => {
	try {
		return await service.getGroupMembersV1(groupId);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const addGroupMember = createAsyncThunk<
	void,
	{groupId: string; body: PostGroupMemberV1Request},
	{rejectValue: ApiFailure}
>("groups/members/add", async ({groupId, body}, {rejectWithValue}) => {
	try {
		await service.postGroupMemberV1(groupId, body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const removeGroupMember = createAsyncThunk<
	void,
	{groupId: string; athleteId: string},
	{rejectValue: ApiFailure}
>("groups/members/remove", async ({groupId, athleteId}, {rejectWithValue}) => {
	try {
		await service.deleteGroupMemberV1(groupId, athleteId);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const fetchGroupScheduleRules = createAsyncThunk<
	GetGroupScheduleRulesV1Response,
	string,
	{rejectValue: ApiFailure}
>("groups/schedule/list", async (groupId, {rejectWithValue}) => {
	try {
		return await service.getGroupScheduleRulesV1(groupId);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const createGroupScheduleRule = createAsyncThunk<
	GroupScheduleRuleV1Response,
	{groupId: string; body: PostGroupScheduleRuleV1Request},
	{rejectValue: ApiFailure}
>("groups/schedule/create", async ({groupId, body}, {rejectWithValue}) => {
	try {
		return await service.postGroupScheduleRuleV1(groupId, body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const updateGroupScheduleRule = createAsyncThunk<
	GroupScheduleRuleV1Response,
	{groupId: string; ruleId: string; body: PutGroupScheduleRuleV1Request},
	{rejectValue: ApiFailure}
>("groups/schedule/update", async ({groupId, ruleId, body}, {rejectWithValue}) => {
	try {
		return await service.putGroupScheduleRuleV1(groupId, ruleId, body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const deleteGroupScheduleRule = createAsyncThunk<
	void,
	{groupId: string; ruleId: string},
	{rejectValue: ApiFailure}
>("groups/schedule/delete", async ({groupId, ruleId}, {rejectWithValue}) => {
	try {
		await service.deleteGroupScheduleRuleV1(groupId, ruleId);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const groupSlice = createSlice({
	name: "groups",
	initialState,
	reducers: {
		clearGroupDetail: state => {
			state.detail = undefined;
			state.detailErrorKind = undefined;
			state.detailLoading = false;
			state.updateLoading = false;
			state.updateErrorKind = undefined;
			state.members = [];
			state.membersErrorKind = undefined;
			state.membersGroupId = undefined;
			state.scheduleRules = [];
			state.scheduleErrorKind = undefined;
			state.scheduleGroupId = undefined;
		},
		patchGroupInList: (state, action: PayloadAction<GroupV1Response>) => {
			const updated = action.payload;
			const index = state.list.findIndex(item => item.id === updated.id);
			if (index >= 0) {
				state.list[index] = updated;
			}
		}
	},
	extraReducers: builder => {
		builder.addCase(fetchGroups.pending, (state, action) => {
			state.listLoading = true;
			state.listErrorKind = undefined;
			state.listRequestId = action.meta.requestId;
		});
		builder.addCase(fetchGroups.fulfilled, (state, action) => {
			if (state.listRequestId !== action.meta.requestId) return;
			state.listLoading = false;
			state.list = action.payload.groups;
			state.total = action.payload.total;
			state.limit = action.payload.limit;
			state.offset = action.payload.offset;
			state.query = action.meta.arg.q;
			state.listErrorKind = undefined;
			state.listRequestId = undefined;
		});
		builder.addCase(fetchGroups.rejected, (state, action) => {
			if (state.listRequestId !== action.meta.requestId) return;
			state.listLoading = false;
			state.listErrorKind = action.payload?.kind ?? "service";
			state.listRequestId = undefined;
		});
		builder.addCase(fetchGroupDetail.pending, state => {
			state.detailLoading = true;
			state.detailErrorKind = undefined;
			state.detail = undefined;
		});
		builder.addCase(fetchGroupDetail.fulfilled, (state, action) => {
			state.detailLoading = false;
			state.detail = action.payload;
		});
		builder.addCase(fetchGroupDetail.rejected, (state, action) => {
			state.detailLoading = false;
			state.detailErrorKind = action.payload?.kind ?? "service";
		});
		builder.addCase(putGroupV1.pending, state => {
			state.updateLoading = true;
			state.updateErrorKind = undefined;
		});
		builder.addCase(putGroupV1.fulfilled, (state, action) => {
			state.updateLoading = false;
			state.detail = action.payload;
			const index = state.list.findIndex(item => item.id === action.payload.id);
			if (index >= 0) {
				state.list[index] = action.payload;
			}
		});
		builder.addCase(putGroupV1.rejected, (state, action) => {
			state.updateLoading = false;
			state.updateErrorKind = action.payload?.kind ?? "service";
		});
		builder.addCase(createGroup.pending, state => {
			state.createLoading = true;
			state.createErrorKind = undefined;
		});
		builder.addCase(createGroup.fulfilled, (state, action) => {
			state.createLoading = false;
			if (state.offset === 0 && state.query === "") {
				state.list = [action.payload, ...state.list];
				state.total += 1;
			}
		});
		builder.addCase(createGroup.rejected, (state, action) => {
			state.createLoading = false;
			state.createErrorKind = action.payload?.kind ?? "service";
		});
		builder.addCase(fetchGroupMembers.pending, (state, action) => {
			state.membersLoading = true;
			state.membersErrorKind = undefined;
			state.membersGroupId = Number(action.meta.arg);
		});
		builder.addCase(fetchGroupMembers.fulfilled, (state, action) => {
			state.membersLoading = false;
			state.members = action.payload.members;
		});
		builder.addCase(fetchGroupMembers.rejected, (state, action) => {
			state.membersLoading = false;
			state.membersErrorKind = action.payload?.kind ?? "service";
		});
		builder.addCase(addGroupMember.pending, state => {
			state.addMemberLoading = true;
		});
		builder.addCase(addGroupMember.fulfilled, state => {
			state.addMemberLoading = false;
		});
		builder.addCase(addGroupMember.rejected, state => {
			state.addMemberLoading = false;
		});
		builder.addCase(removeGroupMember.pending, state => {
			state.removeMemberLoading = true;
		});
		builder.addCase(removeGroupMember.fulfilled, state => {
			state.removeMemberLoading = false;
		});
		builder.addCase(removeGroupMember.rejected, state => {
			state.removeMemberLoading = false;
		});
		builder.addCase(fetchGroupScheduleRules.pending, (state, action) => {
			state.scheduleLoading = true;
			state.scheduleErrorKind = undefined;
			state.scheduleGroupId = Number(action.meta.arg);
		});
		builder.addCase(fetchGroupScheduleRules.fulfilled, (state, action) => {
			state.scheduleLoading = false;
			state.scheduleRules = action.payload.rules;
		});
		builder.addCase(fetchGroupScheduleRules.rejected, (state, action) => {
			state.scheduleLoading = false;
			state.scheduleErrorKind = action.payload?.kind ?? "service";
		});
		builder.addCase(createGroupScheduleRule.pending, state => {
			state.createRuleLoading = true;
		});
		builder.addCase(createGroupScheduleRule.fulfilled, (state, action) => {
			state.createRuleLoading = false;
			state.scheduleRules = [...state.scheduleRules, action.payload];
		});
		builder.addCase(createGroupScheduleRule.rejected, state => {
			state.createRuleLoading = false;
		});
		builder.addCase(updateGroupScheduleRule.pending, state => {
			state.updateRuleLoading = true;
		});
		builder.addCase(updateGroupScheduleRule.fulfilled, (state, action) => {
			state.updateRuleLoading = false;
			const index = state.scheduleRules.findIndex(rule => rule.id === action.payload.id);
			if (index >= 0) state.scheduleRules[index] = action.payload;
		});
		builder.addCase(updateGroupScheduleRule.rejected, state => {
			state.updateRuleLoading = false;
		});
		builder.addCase(deleteGroupScheduleRule.pending, state => {
			state.deleteRuleLoading = true;
		});
		builder.addCase(deleteGroupScheduleRule.fulfilled, (state, action) => {
			state.deleteRuleLoading = false;
			const ruleId = Number(action.meta.arg.ruleId);
			state.scheduleRules = state.scheduleRules.filter(rule => rule.id !== ruleId);
		});
		builder.addCase(deleteGroupScheduleRule.rejected, state => {
			state.deleteRuleLoading = false;
		});
	}
});

export const groupActions = groupSlice.actions;
export default groupSlice.reducer;