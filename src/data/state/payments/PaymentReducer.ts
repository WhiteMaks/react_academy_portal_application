import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {ApiErrorKind, ApiFailure, toApiFailure} from "../../../api/ApiError";
import GetPaymentsOverviewV1Response from "../../../api/models/payments/GetPaymentsOverviewV1Response";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import PostPaymentRecordV1Request from "../../../api/models/payments/PostPaymentRecordV1Request";
import PaymentRecordV1Response from "../../../api/models/payments/PaymentRecordV1Response";

export interface PaymentsOverviewParams {
	q: string;
	billing_mode?: string;
	include_inactive?: boolean;
}

interface PaymentsState {
	negativeBalance: PaymentOverviewAthleteV1[];
	subscriptionExpiring: PaymentOverviewAthleteV1[];
	noCoverage: PaymentOverviewAthleteV1[];
	overviewLoading: boolean;
	overviewErrorKind?: ApiErrorKind;
	overviewRequestId?: string;
	recordLoading: boolean;
	recordErrorKind?: ApiErrorKind;
	lastFilters: PaymentsOverviewParams;
}

const initialState: PaymentsState = {
	negativeBalance: [],
	subscriptionExpiring: [],
	noCoverage: [],
	overviewLoading: false,
	recordLoading: false,
	lastFilters: {q: ""}
};

const service = AcademyPortalService.getInstance();

export const fetchPaymentsOverview = createAsyncThunk<
	GetPaymentsOverviewV1Response,
	PaymentsOverviewParams,
	{rejectValue: ApiFailure}
>("payments/fetchOverview", async (params, {rejectWithValue}) => {
	try {
		return await service.getPaymentsOverviewV1(params);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

export const postPaymentRecord = createAsyncThunk<
	PaymentRecordV1Response,
	PostPaymentRecordV1Request,
	{rejectValue: ApiFailure}
>("payments/postRecord", async (body, {rejectWithValue}) => {
	try {
		return await service.postPaymentRecordV1(body);
	} catch (error) {
		return rejectWithValue(toApiFailure(error));
	}
});

const paymentSlice = createSlice({
	name: "payments",
	initialState,
	reducers: {},
	extraReducers: builder => {
		builder
			.addCase(fetchPaymentsOverview.pending, (state, action) => {
				state.overviewLoading = true;
				state.overviewErrorKind = undefined;
				state.overviewRequestId = action.meta.requestId;
				state.lastFilters = action.meta.arg;
			})
			.addCase(fetchPaymentsOverview.fulfilled, (state, action) => {
				if (state.overviewRequestId !== action.meta.requestId) return;
				state.overviewLoading = false;
				state.negativeBalance = action.payload.negative_balance;
				state.subscriptionExpiring = action.payload.subscription_expiring;
				state.noCoverage = action.payload.no_coverage;
			})
			.addCase(fetchPaymentsOverview.rejected, (state, action) => {
				if (state.overviewRequestId !== action.meta.requestId) return;
				state.overviewLoading = false;
				state.overviewErrorKind = action.payload?.kind ?? "service";
				state.negativeBalance = [];
				state.subscriptionExpiring = [];
				state.noCoverage = [];
			})
			.addCase(postPaymentRecord.pending, state => {
				state.recordLoading = true;
				state.recordErrorKind = undefined;
			})
			.addCase(postPaymentRecord.fulfilled, state => {
				state.recordLoading = false;
			})
			.addCase(postPaymentRecord.rejected, (state, action) => {
				state.recordLoading = false;
				state.recordErrorKind = action.payload?.kind ?? "service";
			});
	}
});

export default paymentSlice.reducer;