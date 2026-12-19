import GroupCoachEmbedV1 from "../../api/models/group/GroupCoachEmbedV1";
import GroupHallEmbedV1 from "../../api/models/group/GroupHallEmbedV1";
import GroupV1Response from "../../api/models/group/GroupV1Response";
import ScheduleEventCoachEmbedV1 from "../../api/models/schedule/ScheduleEventCoachEmbedV1";
import {formatPersonName} from "./athleteDisplay";

type CoachNameParts = {
	first_name: string;
	last_name: string;
	patronymic?: string | null;
};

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

/** Список / расписание: «Фамилия И.О.» */
export const formatGroupCoachNameShort = (first: string, last: string, patronymic?: string | null): string => {
	const lastPart = last.trim();
	const firstInitial = first.trim().charAt(0);
	if (!lastPart || !firstInitial) return lastPart || first.trim();
	const patronymicInitial = patronymic?.trim().charAt(0);
	const initials = patronymicInitial ? `${firstInitial}.${patronymicInitial}.` : `${firstInitial}.`;
	return `${lastPart} ${initials}`;
};

const formatCoachNameShortFromParts = (coach: CoachNameParts): string =>
	formatGroupCoachNameShort(coach.first_name, coach.last_name, coach.patronymic);

export const formatGroupCoachesNames = (
	coaches: ReadonlyArray<GroupCoachEmbedV1 | ScheduleEventCoachEmbedV1>
): string => coaches.map(formatCoachNameShortFromParts).join(", ");

export const groupCoachesFieldLabel = (count: number): "Тренер" | "Тренеры" =>
	count > 1 ? "Тренеры" : "Тренер";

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
	[group.specialization_name?.trim(), group.age_label?.trim()].filter(Boolean).join(" · ");

export const formatGroupMemberName = (first: string, last: string, patronymic?: string | null): string => {
	const head = [last.trim(), first.trim()].filter(Boolean).join(" ");
	return patronymic?.trim() ? `${head} ${patronymic.trim()}` : head;
};

export const formatGroupDetailSubline = (group: GroupV1Response): string => {
	const parts = [
		[group.specialization_name?.trim(), group.age_label?.trim()].filter(Boolean).join(" · "),
		formatMembersCount(group.members_count),
		`${group.hall.name}, ${group.hall.branch_name?.trim() || "—"}`
	].filter(part => part && part !== "—");
	return parts.join(" · ");
};

export const formatScheduleSummaryCell = (summary?: string | null): string => {
	const trimmed = summary?.trim();
	return trimmed ? trimmed : "—";
};