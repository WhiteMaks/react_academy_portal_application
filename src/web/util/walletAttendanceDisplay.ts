import AthletePaymentAlertV1 from "../../api/models/attendance/AthletePaymentAlertV1";
import AttendanceWarningV1 from "../../api/models/attendance/AttendanceWarningV1";

export type WalletBadgeView = {
	className: string;
	label: string;
	title?: string;
};

export function paymentAlertWalletBadge(alert: AthletePaymentAlertV1): WalletBadgeView | null {
	switch (alert.code) {
		case "subscription_expiring":
		case "payment_due_soon":
			return {
				className: "wallet-badge wallet-badge--monthly",
				label: "месячный",
				title: alert.detail
			};
		case "wallet_no_coverage":
			return {className: "wallet-badge wallet-badge--muted", label: "нет покрытия", title: alert.detail};
		case "wallet_negative":
			return {className: "wallet-badge wallet-badge--balance", label: "с баланса", title: alert.detail};
		default:
			return null;
	}
}

export function attendanceRowWalletWarningClass(warning?: AttendanceWarningV1): string {
	return warning ? "attendance-row attendance-row--wallet-warning" : "attendance-row";
}