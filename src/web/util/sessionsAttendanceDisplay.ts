import AthletePaymentAlertV1 from "../../api/models/attendance/AthletePaymentAlertV1";
import AttendanceWarningV1 from "../../api/models/attendance/AttendanceWarningV1";

export type SessionsBadgeView = {
	className: string;
	label: string;
	title?: string;
	showIcon?: boolean;
};

export function paymentAlertSessionsBadge(alert: AthletePaymentAlertV1): SessionsBadgeView | null {
	switch (alert.code) {
		case "sessions_depleted":
			return {
				className: "wallet-badge wallet-badge--sessions-zero",
				label: alert.label || "Нет посещений",
				title: alert.detail
			};
		case "sessions_low":
			return {
				className: "wallet-badge wallet-badge--sessions-low",
				label: alert.label || "Мало посещений",
				title: alert.detail,
				showIcon: true
			};
		default:
			return alert.label
				? {className: "wallet-badge wallet-badge--muted", label: alert.label, title: alert.detail}
				: null;
	}
}

export function attendanceRowSessionsWarningClass(warning?: AttendanceWarningV1): string {
	return warning ? "attendance-row attendance-row--sessions-warning" : "attendance-row";
}