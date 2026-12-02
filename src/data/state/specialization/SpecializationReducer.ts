import {createAsyncThunk, createSlice, PayloadAction} from "@reduxjs/toolkit";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {ApiErrorKind, ApiFailure, toApiFailure} from "../../../api/ApiError";
import GetSpecializationsV1Response from "../../../api/models/specialization/GetSpecializationsV1Response";
import SpecializationV1Response from "../../../api/models/specialization/SpecializationV1Response";
import PostSpecializationV1Request from "../../../api/models/specialization/PostSpecializationV1Request";
import PutSpecializationV1Request from "../../../api/models/specialization/PutSpecializationV1Request";
import {SPECIALIZATIONS_LIST_DEFAULT_LIMIT} from "../../../api/constants/specializationFieldLimits";

const LIST_LIMIT = SPECIALIZATIONS_LIST_DEFAULT_LIMIT;

export interface SpecializationsListParams {
	q: string;
	offset: number;
	include_archived?: boolean;
}

interface SpecializationsState {
	list: SpecializationV1Response[];
	total: number;
	limit: number;
	offset: number;
	query: string;
	listLoading: boolean;
	listErrorKind?: ApiErrorKind;
	listRequestId?: string;
	createLoading: boolean;
	createErrorKind?: ApiErrorKind;
	updateLoading: boolean;
	updateErrorKind?: ApiErrorKind;
}

const initialState: SpecializationsState = {
	list: [],
	total: 0,
	limit: LIST_LIMIT,
	offset: 0,
	query: "",
	listLoading: false,
	createLoading: false,
	updateLoading: false
};

const service = AcademyPortalService.getInstance();

export const fetchSpecializations = createAsyncThunk<
	GetSpecializationsV1Response,
	SpecializationsListParams,
	{rejectValue: ApiFailure}
>("specializations/list", async ({q, offset, include_archived}, {rejectWithValue}) => {
	try {
		return await service.getSpecializationsV1({
			q: q || undefined,
			limit: LIST_LIMIT,
			offset,
			include_archived: include_archived ?? true
		});
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const createSpecialization = createAsyncThunk<
	SpecializationV1Response,
	PostSpecializationV1Request,
	{rejectValue: ApiFailure}
>("specializations/create", async (body, {rejectWithValue}) => {
	try {
		return await service.postSpecializationV1(body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const updateSpecialization = createAsyncThunk<
	SpecializationV1Response,
	{id: string; body: PutSpecializationV1Request},
	{rejectValue: ApiFailure}
>("specializations/update", async ({id, body}, {rejectWithValue}) => {
	try {
		return await service.putSpecializationV1(id, body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const specializationSlice = createSlice({
	name: "specializations",
	initialState,
	reducers: {
		patchSpecializationInList: (state, action: PayloadAction<SpecializationV1Response>) => {
			const index = state.list.findIndex(item => item.id === action.payload.id);
			if (index >= 0) {
				state.list[index] = action.payload;
			}
		}
	},
	extraReducers: builder => {
		builder.addCase(fetchSpecializations.pending, (state, action) => {
			state.listLoading = true;
			state.listErrorKind = undefined;
			state.listRequestId = action.meta.requestId;
		});
		builder.addCase(fetchSpecializations.fulfilled, (state, action) => {
			if (state.listRequestId !== action.meta.requestId) return;
			state.listLoading = false;
			state.list = action.payload.specializations;
			state.total = action.payload.total;
			state.limit = action.payload.limit;
			state.offset = action.payload.offset;
			state.query = action.meta.arg.q;
			state.listErrorKind = undefined;
			state.listRequestId = undefined;
		});
		builder.addCase(fetchSpecializations.rejected, (state, action) => {
			if (state.listRequestId !== action.meta.requestId) return;
			state.listLoading = false;
			state.listErrorKind = action.payload?.kind ?? "service";
			state.listRequestId = undefined;
		});

		builder.addCase(createSpecialization.pending, state => {
			state.createLoading = true;
			state.createErrorKind = undefined;
		});
		builder.addCase(createSpecialization.fulfilled, state => {
			state.createLoading = false;
		});
		builder.addCase(createSpecialization.rejected, (state, action) => {
			state.createLoading = false;
			state.createErrorKind = action.payload?.kind;
		});

		builder.addCase(updateSpecialization.pending, state => {
			state.updateLoading = true;
			state.updateErrorKind = undefined;
		});
		builder.addCase(updateSpecialization.fulfilled, (state, action) => {
			state.updateLoading = false;
			const index = state.list.findIndex(item => item.id === action.payload.id);
			if (index >= 0) {
				state.list[index] = action.payload;
			}
		});
		builder.addCase(updateSpecialization.rejected, (state, action) => {
			state.updateLoading = false;
			state.updateErrorKind = action.payload?.kind;
		});
	}
});

export const specializationActions = specializationSlice.actions;
export default specializationSlice.reducer;