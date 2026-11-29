import {LIST_QUERY_DEFAULT_LIMIT, LIST_QUERY_MAX_LIMIT} from "./listPagination";

/** Синхронно с go `internal/model/group_limits.go` и migration 8. */
export const GROUP_NAME_MAX_LEN = 120;
export const GROUP_DIRECTION_MAX_LEN = 100;
export const GROUP_AGE_LABEL_MAX_LEN = 100;
export const GROUP_NOTE_MAX_LEN = 2000;

export const GROUPS_LIST_DEFAULT_LIMIT = LIST_QUERY_DEFAULT_LIMIT;
export const GROUPS_LIST_MAX_LIMIT = LIST_QUERY_MAX_LIMIT;
export const GROUPS_SEARCH_Q_MAX_LEN = 200;
export const SCHEDULE_RULE_NOTE_MAX_LEN = 500;
export const MEMBER_SEARCH_Q_MAX_LEN = 200;

export {ATHLETE_FIELD_TOO_LONG_MSG as GROUP_FIELD_TOO_LONG_MSG, trimToMax} from "./athleteFieldLimits";