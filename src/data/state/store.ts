import {combineReducers, configureStore} from "@reduxjs/toolkit";
import {TypedUseSelectorHook, useDispatch, useSelector} from "react-redux";
import microserviceReducer from "./microservice/MicroserviceReducer";
import userTokenReducer from "./user/UserTokenReducer";
import userReducer from "./user/UserReducer";
import adminBootstrapReducer from "./user/AdminBootstrapReducer";
import athleteReducer from "./athlete/AthleteReducer";
import coachReducer from "./coach/CoachReducer";
import branchReducer from "./branch/BranchReducer";
import hallReducer from "./hall/HallReducer";
import groupReducer from "./group/GroupReducer";
import paymentReducer from "./payments/PaymentReducer";
import specializationReducer from "./specialization/SpecializationReducer";
const globalReducer = combineReducers({
	microserviceReducer: microserviceReducer,
	userTokenReducer: userTokenReducer,
	userReducer: userReducer,
	adminBootstrapReducer: adminBootstrapReducer,
	athleteReducer: athleteReducer,
	coachReducer: coachReducer,
	branchReducer: branchReducer,
	hallReducer: hallReducer,
	groupReducer: groupReducer,
	paymentReducer: paymentReducer,
	specializationReducer: specializationReducer
});

export const initGlobalStore = () => {
	return configureStore({
		reducer: globalReducer
	});
}

export type GlobalState = ReturnType<typeof globalReducer>;
export type GlobalStore = ReturnType<typeof initGlobalStore>;
export type GlobalDispatch = GlobalStore['dispatch'];

export const useGlobalDispatch = () => useDispatch<GlobalDispatch>();
export const useGlobalSelector: TypedUseSelectorHook<GlobalState> = useSelector;