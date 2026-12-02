import {parseIsoDate} from "./athleteDisplay";

export type ScheduleViewMode = "day" | "week" | "month" | "year";

export const SCHEDULE_VIEW_MODES: ScheduleViewMode[] = ["day", "week", "month", "year"];

export const WEEKDAY_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

const MONTHS_GENITIVE = [
	"января",
	"февраля",
	"марта",
	"апреля",
	"мая",
	"июня",
	"июля",
	"августа",
	"сентября",
	"октября",
	"ноября",
	"декабря"
] as const;

/** Короткие месяцы в подписях событий (паритет `design/pages/schedule.html`: «Среда 26 нояб»). */
export const MONTH_SHORT_TILE = [
	"янв",
	"фев",
	"мар",
	"апр",
	"май",
	"июн",
	"июл",
	"авг",
	"сен",
	"окт",
	"нояб",
	"дек"
] as const;

const MONTHS_NOMINATIVE = [
	"Январь",
	"Февраль",
	"Март",
	"Апрель",
	"Май",
	"Июнь",
	"Июль",
	"Август",
	"Сентябрь",
	"Октябрь",
	"Ноябрь",
	"Декабрь"
] as const;

const WEEKDAY_LONG = [
	"Воскресенье",
	"Понедельник",
	"Вторник",
	"Среда",
	"Четверг",
	"Пятница",
	"Суббота"
] as const;

export const formatIsoDateUtc = (date: Date): string => {
	const y = date.getUTCFullYear();
	const m = String(date.getUTCMonth() + 1).padStart(2, "0");
	const d = String(date.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
};

export const todayIsoLocal = (): string => {
	const now = new Date();
	return formatIsoDateUtc(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
};

export const parseViewMode = (raw: string | null): ScheduleViewMode | null => {
	if (raw === "day" || raw === "week" || raw === "month" || raw === "year") return raw;
	return null;
};

export const parseAnchorDate = (raw: string | null): string => {
	if (raw && parseIsoDate(raw)) return raw;
	return todayIsoLocal();
};

export const parseOptionalId = (raw: string | null): number | undefined => {
	if (!raw) return undefined;
	const n = Number(raw);
	return Number.isSafeInteger(n) && n > 0 ? n : undefined;
};

export const startOfWeekMondayIso = (iso: string): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	const dow = date.getUTCDay();
	const diff = dow === 0 ? -6 : 1 - dow;
	date.setUTCDate(date.getUTCDate() + diff);
	return formatIsoDateUtc(date);
};

export const addDaysIso = (iso: string, days: number): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	date.setUTCDate(date.getUTCDate() + days);
	return formatIsoDateUtc(date);
};

export const addMonthsIso = (iso: string, months: number): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	const year = date.getUTCFullYear();
	const month = date.getUTCMonth() + months;
	const day = date.getUTCDate();
	const next = new Date(Date.UTC(year, month, day));
	return formatIsoDateUtc(next);
};

export const addYearsIso = (iso: string, years: number): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	const next = new Date(Date.UTC(date.getUTCFullYear() + years, date.getUTCMonth(), date.getUTCDate()));
	return formatIsoDateUtc(next);
};

export const computeScheduleRange = (
	view: ScheduleViewMode,
	anchorIso: string
): {from: string; to: string} => {
	const anchor = parseIsoDate(anchorIso);
	if (!anchor) return {from: anchorIso, to: anchorIso};

	switch (view) {
		case "day":
			return {from: anchorIso, to: anchorIso};
		case "week": {
			const from = startOfWeekMondayIso(anchorIso);
			return {from, to: addDaysIso(from, 6)};
		}
		case "month": {
			const year = anchor.getUTCFullYear();
			const month = anchor.getUTCMonth();
			const from = formatIsoDateUtc(new Date(Date.UTC(year, month, 1)));
			const to = formatIsoDateUtc(new Date(Date.UTC(year, month + 1, 0)));
			return {from, to};
		}
		case "year": {
			const year = anchor.getUTCFullYear();
			return {from: `${year}-01-01`, to: `${year}-12-31`};
		}
	}
};

export const shiftAnchorForView = (
	view: ScheduleViewMode,
	anchorIso: string,
	direction: -1 | 1
): string => {
	switch (view) {
		case "day":
			return addDaysIso(anchorIso, direction);
		case "week":
			return addDaysIso(anchorIso, direction * 7);
		case "month":
			return addMonthsIso(anchorIso, direction);
		case "year":
			return addYearsIso(anchorIso, direction);
	}
};

export const formatScheduleEventOccurrenceLabel = (iso: string): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	const dow = WEEKDAY_LONG[date.getUTCDay()];
	const day = date.getUTCDate();
	const month = MONTH_SHORT_TILE[date.getUTCMonth()];
	return `${dow} ${day} ${month}`;
};

const formatDayMonth = (iso: string): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	return `${date.getUTCDate()} ${MONTHS_GENITIVE[date.getUTCMonth()]}`;
};

export const formatSchedulePeriodLabel = (view: ScheduleViewMode, from: string, to: string): string => {
	const fromDate = parseIsoDate(from);
	const toDate = parseIsoDate(to);
	if (!fromDate || !toDate) return "";

	switch (view) {
		case "day": {
			const y = fromDate.getUTCFullYear();
			return `День · ${fromDate.getUTCDate()} ${MONTHS_GENITIVE[fromDate.getUTCMonth()]} ${y}`;
		}
		case "week": {
			const sameMonth =
				fromDate.getUTCMonth() === toDate.getUTCMonth() &&
				fromDate.getUTCFullYear() === toDate.getUTCFullYear();
			const y = toDate.getUTCFullYear();
			if (sameMonth) {
				return `Неделя · ${fromDate.getUTCDate()} – ${toDate.getUTCDate()} ${MONTHS_GENITIVE[toDate.getUTCMonth()]} ${y}`;
			}
			return `Неделя · ${formatDayMonth(from)} – ${formatDayMonth(to)} ${y}`;
		}
		case "month":
			return `Месяц · ${MONTHS_GENITIVE[fromDate.getUTCMonth()]} ${fromDate.getUTCFullYear()}`;
		case "year":
			return `Год · ${fromDate.getUTCFullYear()}`;
	}
};

export type MonthGridCell = {
	iso: string;
	dayNum: number;
	muted: boolean;
	weekday: number;
};

/** Сетка месяца: с понедельника, включая «хвост» соседних месяцев. */
export const buildMonthGrid = (anchorIso: string): MonthGridCell[] => {
	const anchor = parseIsoDate(anchorIso);
	if (!anchor) return [];
	const year = anchor.getUTCFullYear();
	const month = anchor.getUTCMonth();
	const first = new Date(Date.UTC(year, month, 1));
	const last = new Date(Date.UTC(year, month + 1, 0));
	const startDow = first.getUTCDay();
	const lead = startDow === 0 ? 6 : startDow - 1;
	const cells: MonthGridCell[] = [];
	const start = new Date(first);
	start.setUTCDate(start.getUTCDate() - lead);
	const totalCells = Math.ceil((lead + last.getUTCDate()) / 7) * 7;
	for (let i = 0; i < totalCells; i++) {
		const d = new Date(start);
		d.setUTCDate(start.getUTCDate() + i);
		const iso = formatIsoDateUtc(d);
		cells.push({
			iso,
			dayNum: d.getUTCDate(),
			muted: d.getUTCMonth() !== month,
			weekday: d.getUTCDay()
		});
	}
	return cells;
};

export const isoWeekdayMonFirst = (iso: string): number => {
	const date = parseIsoDate(iso);
	if (!date) return 1;
	const d = date.getUTCDay();
	return d === 0 ? 7 : d;
};

export const formatWeekdayHead = (iso: string): {short: string; day: number; today: boolean} => {
	const date = parseIsoDate(iso);
	if (!date) return {short: "—", day: 0, today: false};
	const idx = isoWeekdayMonFirst(iso) - 1;
	return {
		short: WEEKDAY_SHORT[idx],
		day: date.getUTCDate(),
		today: iso === todayIsoLocal()
	};
};

export const formatMonthDayTitle = (iso: string): string => {
	const date = parseIsoDate(iso);
	if (!date) return iso;
	const dow = isoWeekdayMonFirst(iso);
	const weekday = WEEKDAY_LONG[dow === 7 ? 0 : dow];
	return `${weekday}, ${date.getUTCDate()} ${MONTHS_GENITIVE[date.getUTCMonth()]}`;
};

export const monthNameRu = (monthIndex0: number): string => MONTHS_NOMINATIVE[monthIndex0] ?? "";

export const trainingsWord = (n: number): string => {
	const mod10 = n % 10;
	const mod100 = n % 100;
	if (mod10 === 1 && mod100 !== 11) return "тренировка";
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "тренировки";
	return "тренировок";
};