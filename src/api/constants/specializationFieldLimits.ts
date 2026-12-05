/** Синхронно с go `internal/model/specialization_limits.go`. */
export const SPECIALIZATION_NAME_MAX_LEN = 120;
export const SPECIALIZATIONS_LIST_DEFAULT_LIMIT = 50;
export const SPECIALIZATIONS_LIST_MAX_LIMIT = 200;
export const SPECIALIZATIONS_SEARCH_Q_MAX_LEN = 200;

export {ATHLETE_FIELD_TOO_LONG_MSG as SPECIALIZATION_FIELD_TOO_LONG_MSG, trimToMax} from "./athleteFieldLimits";