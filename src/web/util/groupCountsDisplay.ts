export const GROUPS_NONE_LABEL = "Пока не назначены";

const groupsWord = (n: number): string => {
	const mod10 = n % 10;
	const mod100 = n % 100;
	if (mod10 === 1 && mod100 !== 11) return "группа";
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "группы";
	return "групп";
};

export const formatGroupsCountLabel = (count: number): string =>
	count === 0 ? GROUPS_NONE_LABEL : `${count} ${groupsWord(count)}`;

export const buildGroupsListHref = (filter: {coach_id?: number; hall_id?: number}): string => {
	const params = new URLSearchParams();
	if (filter.coach_id !== undefined) params.set("coach_id", String(filter.coach_id));
	if (filter.hall_id !== undefined) params.set("hall_id", String(filter.hall_id));
	const query = params.toString();
	return query ? `/groups?${query}` : "/groups";
};