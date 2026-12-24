import {LIST_QUERY_DEFAULT_LIMIT, LIST_QUERY_MAX_LIMIT} from "./listPagination";

/** Синхронно с go `internal/model/athlete_limits.go` и migration 4. */
export const ATHLETE_NAME_MAX_LEN = 100;
export const ATHLETE_NOTE_MAX_LEN = 2000;
/** Сырой ввод с маской (пробелы/скобки); до 15 цифр E.164; после API ≤ 16 символов. */
export const ATHLETE_PHONE_INPUT_MAX_LEN = 36;

/** identity_* — синхронно с go `internal/model/athlete_limits.go`. */
export const ATHLETE_IDENTITY_SERIES_MAX_LEN = 20;
export const ATHLETE_IDENTITY_NUMBER_MAX_LEN = 20;
export const ATHLETE_IDENTITY_ISSUED_BY_MAX_LEN = 500;
export const ATHLETE_IDENTITY_UNIT_CODE_MAX_LEN = 7;
export const ATHLETE_IDENTITY_PASSPORT_SERIES_LEN = 4;
export const ATHLETE_IDENTITY_PASSPORT_NUMBER_LEN = 6;
export const ATHLETE_IDENTITY_CERTIFICATE_NUMBER_LEN = 6;

export const ATHLETES_LIST_DEFAULT_LIMIT = LIST_QUERY_DEFAULT_LIMIT;
export const ATHLETES_LIST_MAX_LIMIT = LIST_QUERY_MAX_LIMIT;
export const ATHLETES_SEARCH_Q_MAX_LEN = 200;

export const ATHLETE_FIELD_TOO_LONG_MSG = (max: number) => `Не больше ${max} символов`;

export function trimToMax(value: string, max: number): string {
	if (value.length <= max) return value;
	return value.slice(0, max);
}