import DashboardBirthdayItemV1 from "../../api/models/dashboard/DashboardBirthdayItemV1";
import {formatDateRu, formatPersonName, parseIsoDate} from "./athleteDisplay";

/** Согласовано с backend default `window_days` и макетом home.html. */
export const HOME_BIRTHDAYS_WINDOW_DAYS = 4;

const RELATIVE_LABEL_RU: Record<string, string> = {
	today: "сегодня",
	yesterday: "вчера",
	tomorrow: "завтра"
};

export const formatBirthdayDayMonthRu = (iso: string): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	const d = String(date.getUTCDate()).padStart(2, "0");
	const m = String(date.getUTCMonth() + 1).padStart(2, "0");
	return `${d}.${m}`;
};

export const birthdayOccurrenceLabelRu = (item: DashboardBirthdayItemV1): string => {
	const relative = item.relative_label?.trim();
	if (relative && RELATIVE_LABEL_RU[relative]) {
		return RELATIVE_LABEL_RU[relative];
	}
	return formatBirthdayDayMonthRu(item.occurrence_date);
};

export const birthdayPersonKindLabelRu = (personKind: DashboardBirthdayItemV1["person_kind"]): string =>
	personKind === "coach" ? "Тренер" : "Спортсмен";

export const birthdayPersonDetailPath = (item: DashboardBirthdayItemV1): string =>
	item.person_kind === "coach" ? `/coaches/${item.id}` : `/athletes/${item.id}`;

/** Первая строка списка: календарь, затем относительная подпись (если есть). */
export const birthdayListHeadlineRu = (item: DashboardBirthdayItemV1): string => {
	const dayMonth = formatBirthdayDayMonthRu(item.occurrence_date);
	const relative = item.relative_label?.trim();
	if (relative && RELATIVE_LABEL_RU[relative]) {
		return `${dayMonth} · ${RELATIVE_LABEL_RU[relative]}`;
	}
	return dayMonth;
};

const birthdayAgePhraseRu = (item: DashboardBirthdayItemV1): string => {
	const past = item.day_offset < 0;
	return past ? `исполнилось ${item.turning_age}` : `исполняется ${item.turning_age}`;
};

/** Вторая строка: ФИО и контекст. */
export const birthdayListSubtitleRu = (item: DashboardBirthdayItemV1): string => {
	const name = birthdayPersonDisplayName(item);
	const kind = birthdayPersonKindLabelRu(item.person_kind);
	return `${name} · ${kind} · ${birthdayAgePhraseRu(item)}`;
};

export const birthdayPersonDisplayName = (item: DashboardBirthdayItemV1): string =>
	formatPersonName(item.first_name, item.last_name, item.patronymic);

export const birthdayEmptyMessageRu = (fromDateIso: string, toDateIso: string): string =>
	`Нет дней рождения с ${formatDateRu(fromDateIso)} по ${formatDateRu(toDateIso)}`;