import type {AdminNavIconKey} from "./adminNavIcons";

export type AdminNavItem = {
	path: string;
	label: string;
	icon: string;
	iconKey?: AdminNavIconKey;
	match: (pathname: string) => boolean;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
	{path: "/", label: "Главная", icon: "⌂", iconKey: "home", match: p => p === "/"},
	{path: "/athletes", label: "Спортсмены", icon: "♙", iconKey: "athletes", match: p => p.startsWith("/athletes")},
	{path: "/coaches", label: "Тренеры", icon: "♟", iconKey: "coaches", match: p => p.startsWith("/coaches")},
	{path: "/gyms", label: "Филиалы", icon: "▦", iconKey: "branches", match: p => p.startsWith("/gyms")},
	{
		path: "/specializations",
		label: "Специализации",
		icon: "◎",
		iconKey: "specializations",
		match: p => p.startsWith("/specializations")
	},
	{path: "/groups", label: "Группы", icon: "◉", iconKey: "groups", match: p => p.startsWith("/groups")},
	{path: "/schedule", label: "Расписание", icon: "▣", iconKey: "schedule", match: p => p.startsWith("/schedule")},
	{path: "/attendance", label: "Посещаемость", icon: "✓", iconKey: "attendance", match: p => p.startsWith("/attendance")},
	{path: "/payments", label: "Платежи", icon: "₽", iconKey: "payments", match: p => p.startsWith("/payments")}
];

export const resolveCrumbTitle = (pathname: string): string => {
	if (pathname === "/") return "Главная";
	const item = ADMIN_NAV_ITEMS.find(nav => nav.match(pathname) && nav.path !== "/");
	return item?.label ?? "Раздел";
};