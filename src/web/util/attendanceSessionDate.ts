import {useCallback, useMemo} from "react";
import {useSearchParams} from "react-router-dom";
import {parseIsoDate} from "./athleteDisplay";
import {addDaysIso, todayIsoLocal} from "./scheduleCalendar";

export const parseOccurrenceDateParam = (raw: string | null): string => {
	if (raw && parseIsoDate(raw)) return raw;
	return todayIsoLocal();
};

export const useAttendanceOccurrenceDate = (): {
	occurrenceDate: string;
	setOccurrenceDate: (iso: string) => void;
	goToday: () => void;
	shiftDay: (direction: -1 | 1) => void;
	listHref: (iso?: string) => string;
} => {
	const [searchParams, setSearchParams] = useSearchParams();

	const occurrenceDate = useMemo(
		() => parseOccurrenceDateParam(searchParams.get("occurrence_date")),
		[searchParams]
	);

	const patchDate = useCallback(
		(iso: string) => {
			setSearchParams(
				prev => {
					const next = new URLSearchParams(prev);
					if (iso === todayIsoLocal()) next.delete("occurrence_date");
					else next.set("occurrence_date", iso);
					return next;
				},
				{replace: true}
			);
		},
		[setSearchParams]
	);

	const setOccurrenceDate = useCallback(
		(iso: string) => {
			if (!parseIsoDate(iso)) return;
			patchDate(iso);
		},
		[patchDate]
	);

	const goToday = useCallback(() => patchDate(todayIsoLocal()), [patchDate]);

	const shiftDay = useCallback(
		(direction: -1 | 1) => {
			patchDate(addDaysIso(occurrenceDate, direction));
		},
		[patchDate, occurrenceDate]
	);

	const listHref = useCallback(
		(iso?: string) => {
			const value = iso ?? occurrenceDate;
			if (value === todayIsoLocal()) return "/attendance";
			return `/attendance?occurrence_date=${encodeURIComponent(value)}`;
		},
		[occurrenceDate]
	);

	return {occurrenceDate, setOccurrenceDate, goToday, shiftDay, listHref};
};