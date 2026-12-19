import {FC, SVGProps} from "react";
import {ReactComponent as AthletesNavIcon} from "./icons/athletes.svg";
import {ReactComponent as BranchesNavIcon} from "./icons/branches.svg";
import {ReactComponent as CoachesNavIcon} from "./icons/coaches.svg";
import {ReactComponent as GroupsNavIcon} from "./icons/groups.svg";
import {ReactComponent as HomeNavIcon} from "./icons/home.svg";
import {ReactComponent as PaymentsNavIcon} from "./icons/payments.svg";
import {ReactComponent as AttendanceNavIcon} from "./icons/attendance.svg";
import {ReactComponent as ScheduleNavIcon} from "./icons/schedule.svg";
import {ReactComponent as SpecializationsNavIcon} from "./icons/specializations.svg";

/**
 * Активные иконки: `icons/<name>.svg` (filled из design/icons/*Icon.svg).
 * Резерв для темы: `icons/<name>-outline.svg` из design/icons/State=….
 * Заливные: design/icons/<Name>Icon.svg → копировать в `icons/<name>.svg` при появлении.
 */
export const ADMIN_NAV_ICON_KEYS = [
	"home",
	"athletes",
	"coaches",
	"branches",
	"groups",
	"schedule",
	"attendance",
	"payments",
	"specializations"
] as const;
export type AdminNavIconKey = (typeof ADMIN_NAV_ICON_KEYS)[number];

const ICONS: Record<AdminNavIconKey, FC<SVGProps<SVGSVGElement>>> = {
	home: HomeNavIcon,
	athletes: AthletesNavIcon,
	coaches: CoachesNavIcon,
	branches: BranchesNavIcon,
	groups: GroupsNavIcon,
	schedule: ScheduleNavIcon,
	attendance: AttendanceNavIcon,
	payments: PaymentsNavIcon,
	specializations: SpecializationsNavIcon
};

export const AdminNavSvgIcon: FC<{iconKey: AdminNavIconKey}> = ({iconKey}) => {
	const Icon = ICONS[iconKey];
	return <Icon aria-hidden focusable="false"/>;
};