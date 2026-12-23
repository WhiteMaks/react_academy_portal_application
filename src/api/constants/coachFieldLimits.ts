import {LIST_QUERY_DEFAULT_LIMIT, LIST_QUERY_MAX_LIMIT} from "./listPagination";

/** Синхронно с go `internal/model/coach_limits.go` и migration 5. */
export const COACH_NAME_MAX_LEN = 100;
export const COACH_SPECIALIZATION_IDS_MAX_LEN = 20;
export const COACH_NOTE_MAX_LEN = 2000;
/** Сырой ввод с маской; до 15 цифр E.164; после API ≤ 16 символов. */
export const COACH_PHONE_INPUT_MAX_LEN = 36;

export const COACHES_LIST_DEFAULT_LIMIT = LIST_QUERY_DEFAULT_LIMIT;
export const COACHES_LIST_MAX_LIMIT = LIST_QUERY_MAX_LIMIT;
export const COACHES_SEARCH_Q_MAX_LEN = 200;

export {ATHLETE_FIELD_TOO_LONG_MSG as COACH_FIELD_TOO_LONG_MSG, trimToMax} from "./athleteFieldLimits";