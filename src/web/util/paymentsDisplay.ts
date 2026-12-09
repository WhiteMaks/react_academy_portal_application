export type PaymentOverviewSegment = "no_sessions" | "sessions_low";

export type SessionsBadgeView = {
	className: string;
	label: string;
	showIcon?: boolean;
};

const NBSP = "\u00a0";

export function formatCentsRubles(cents: number): string {
	const rub = Math.abs(cents) / 100;
	const fixed = Number.isInteger(rub) ? String(rub) : rub.toFixed(2).replace(/\.?0+$/, "");
	const parts = fixed.split(".");
	const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
	const dec = parts[1];
	return dec ? `${intPart},${dec}${NBSP}₽` : `${intPart}${NBSP}₽`;
}

export function formatCentsRublesSigned(cents: number): string {
	if (cents < 0) return `−${formatCentsRubles(cents)}`;
	return formatCentsRubles(cents);
}

export function parseRublesToCents(raw: string): number | null {
	const normalized = raw.replace(/\s/g, "").replace(",", ".");
	if (!normalized) return null;
	const value = Number(normalized);
	if (!Number.isFinite(value) || value < 0) return null;
	return Math.round(value * 100);
}

export function formatDateRu(iso: string): string {
	const [y, m, d] = iso.split("-");
	if (!y || !m || !d) return iso;
	return `${d}.${m}.${y}`;
}

/** legacy session_package → разовое (пакеты сняты с продукта) */
export function normalizeBillingMode(mode: string): string {
	return mode === "session_package" ? "single_session" : mode;
}

export function billingModeLabel(mode: string): string {
	switch (normalizeBillingMode(mode)) {
		case "monthly":
			return "Месячный";
		case "single_session":
			return "Разовая предоплата";
		default:
			return mode;
	}
}

export function billingModeSelectLabel(mode: string): string {
	switch (normalizeBillingMode(mode)) {
		case "monthly":
			return "Месячный абонемент";
		case "single_session":
			return "Разовое занятие";
		default:
			return mode;
	}
}

export function trainingAccessLabel(access: string): string {
	return access === "deny" ? "Запрещён" : "Разрешён";
}

export function trainingAccessClass(access: string): string {
	return access === "deny" ? "payments-access--deny" : "payments-access--allow";
}

export function formatPaymentAthleteMeta(): string {
	return "";
}

const sessionWord = (n: number): string => {
	const mod10 = n % 10;
	const mod100 = n % 100;
	if (mod10 === 1 && mod100 !== 11) return "занятие";
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "занятия";
	return "занятий";
};

export function overviewSessionsBadge(
	remaining: number,
	segment: PaymentOverviewSegment
): SessionsBadgeView {
	if (remaining === 0 || segment === "no_sessions") {
		return {className: "wallet-badge wallet-badge--sessions-zero", label: "0 занятий"};
	}
	if (remaining <= 2 || segment === "sessions_low") {
		return {
			className: "wallet-badge wallet-badge--sessions-low",
			label: `Осталось ${remaining} ${sessionWord(remaining)}`,
			showIcon: true
		};
	}
	return {className: "wallet-badge wallet-badge--sessions", label: `Осталось ${remaining} занятий`};
}

export function aggregateSessionsBadge(remaining: number): SessionsBadgeView {
	if (remaining === 0) {
		return {className: "wallet-badge wallet-badge--sessions-zero", label: "0 занятий"};
	}
	if (remaining <= 2) {
		return {
			className: "wallet-badge wallet-badge--sessions-low",
			label: `${remaining} ${sessionWord(remaining)}`,
			showIcon: true
		};
	}
	return {className: "wallet-badge wallet-badge--sessions", label: `${remaining} ${sessionWord(remaining)}`};
}

export type OverviewActiveBatchesView =
	| {kind: "meta"; text: string}
	| {kind: "badge"; className: string; label: string; meta?: string};

export function overviewActiveBatchesView(
	row: {
		active_batches_count: number;
		billing_mode: string;
		head_subscription_type?: string | null;
		head_sessions_remaining?: number | null;
		head_sessions_total?: number | null;
	},
	segment: PaymentOverviewSegment
): OverviewActiveBatchesView {
	if (row.active_batches_count === 0) {
		return {kind: "meta", text: segment === "no_sessions" ? "нет оплат" : "—"};
	}
	const headType = row.head_subscription_type;
	const rem = row.head_sessions_remaining;
	const total = row.head_sessions_total;
	if (headType && rem != null && total != null && total > 0) {
		return {
			kind: "badge",
			className: subscriptionPackBadgeClass(headType),
			label: `${rem} / ${total}`,
			meta: headType === "monthly" ? "месячная" : undefined
		};
	}
	const mode = normalizeBillingMode(row.billing_mode);
	return {
		kind: "badge",
		className:
			mode === "monthly" ? "wallet-badge wallet-badge--monthly" : "wallet-badge wallet-badge--purchase",
		label: `${row.active_batches_count} активных`,
		meta: mode === "monthly" ? "месячная" : undefined
	};
}

export function paymentRecordKindLabel(kind: string): string {
	switch (kind) {
		case "monthly":
			return "Месячный абонемент";
		case "sessions_purchase":
			return "Купить занятия";
		case "adjustment":
			return "Корректировка";
		default:
			return kind;
	}
}

export function billingActivityKindLabel(type: string, paymentKind?: string): string {
	if (type === "session_debit") {
		return "Списание за тренировку";
	}
	if (paymentKind) {
		return paymentRecordKindLabel(paymentKind);
	}
	return type;
}

export function billingActivitySessionsMeta(
	type: string,
	paymentKind: string | undefined,
	sessionsCount?: number | null,
	sessionsDelta?: number | null
): string | null {
	if (type === "session_debit" && sessionsDelta != null && sessionsDelta !== 0) {
		return String(sessionsDelta);
	}
	return paymentRecordSessionsMeta(paymentKind ?? "", sessionsCount);
}

export function paymentRecordSessionsMeta(kind: string, sessionsCount?: number | null): string | null {
	if (sessionsCount == null || sessionsCount === 0) return null;
	if (kind === "adjustment") {
		const signed = sessionsCount > 0 ? `+${sessionsCount}` : String(sessionsCount);
		return signed;
	}
	return `+${sessionsCount}`;
}

export function subscriptionPackTypeLabel(subscriptionType: string): string {
	switch (subscriptionType) {
		case "monthly":
			return "Месячный абонемент";
		case "sessions_purchase":
			return "Покупка занятий";
		default:
			return subscriptionType;
	}
}

export function subscriptionPackBadgeClass(subscriptionType: string): string {
	return subscriptionType === "monthly"
		? "wallet-badge wallet-badge--monthly"
		: "wallet-badge wallet-badge--purchase";
}

export function personInitials(firstName: string, lastName: string): string {
	const a = lastName.trim().charAt(0);
	const b = firstName.trim().charAt(0);
	return `${a}${b}`.toUpperCase();
}

export function paymentMethodLabel(method: string): string {
	switch (method) {
		case "cash":
			return "Наличные";
		case "card":
			return "Карта";
		case "transfer":
			return "Перевод";
		default:
			return method;
	}
}

export function paymentHistoryMethodLabel(method: string): string {
	if (!method) return "—";
	return paymentMethodLabel(method);
}

export function todayIsoDate(): string {
	const d = new Date();
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${y}-${m}-${day}`;
}