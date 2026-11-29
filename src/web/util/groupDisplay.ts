import GroupHallEmbedV1 from "../../api/models/group/GroupHallEmbedV1";
import GroupV1Response from "../../api/models/group/GroupV1Response";
import {formatPersonName} from "./athleteDisplay";

export const groupActivityStatusLabel = (status: string): {text: string; active: boolean} => {
	const active = status === "active";
	return {text: active ? "Активна" : "Неактивна", active};
};

export const groupInitials = (name: string): string => {
	const parts = name.split(/[·\s]+/).map(part => part.trim()).filter(Boolean);
	if (parts.length === 0) return "??";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
};

export const formatGroupCoachName = (
	first: string,
	last: string,
	patronymic?: string | null
): string => formatPersonName(first, last, patronymic);

export const formatHallWithBranch = (hall: GroupHallEmbedV1): string => {
	const branch = hall.branch_name?.trim();
	if (branch) return `${hall.name} · ${branch}`;
	return hall.name;
};

export const formatGroupHallDisplay = (hall: GroupHallEmbedV1): string =>
	`${hall.name} · ${hall.branch_name?.trim() || "—"}`;

const athletesWord = (n: number): string => {
	const mod10 = n % 10;
	const mod100 = n % 100;
	if (mod10 === 1 && mod100 !== 11) return "спортсмен";
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "спортсмена";
	return "спортсменов";
};

export const formatMembersCount = (members: number): string => `${members} ${athletesWord(members)}`;

export const formatGroupMetaLine = (group: GroupV1Response): string =>
	[group.direction?.trim(), group.age_label?.trim()].filter(Boolean).join(" · ");

export const formatGroupMemberName = (first: string, last: string, patronymic?: string | null): string => {
	const head = [last.trim(), first.trim()].filter(Boolean).join(" ");
	return patronymic?.trim() ? `${head} ${patronymic.trim()}` : head;
};

export const formatGroupDetailSubline = (group: GroupV1Response): string => {
	const parts = [
		[group.direction?.trim(), group.age_label?.trim()].filter(Boolean).join(" · "),
		formatMembersCount(group.members_count),
		`${group.hall.name}, ${group.hall.branch_name?.trim() || "—"}`
	].filter(part => part && part !== "—");
	return parts.join(" · ");
};

export const formatScheduleSummaryCell = (summary?: string | null): string => {
	const trimmed = summary?.trim();
	return trimmed ? trimmed : "—";
};

const DIRECTION_FILTER_MATCH: Record<string, RegExp> = {
	kickboxing: /кикбоксинг/i,
	karate: /каратэ/i,
	mma: /мма/i
};

export const groupMatchesDirectionFilter = (group: GroupV1Response, filter: string): boolean => {
	if (!filter) return true;
	const pattern = DIRECTION_FILTER_MATCH[filter];
	if (!pattern) return true;
	const direction = group.direction?.trim() ?? "";
	return pattern.test(direction);
};