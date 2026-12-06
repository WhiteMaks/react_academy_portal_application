import PaymentOverviewAthleteV1 from "../../api/models/payments/PaymentOverviewAthleteV1";

export type PaymentOverviewSegment = "negative_balance" | "subscription_expiring" | "no_coverage";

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

const dayRu = (n: number): string => {
	const mod10 = n % 10;
	const mod100 = n % 100;
	if (mod10 === 1 && mod100 !== 11) return "день";
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
	return "дней";
};

/** legacy session_package → разовое (пакеты сняты с продукта) */
export function normalizeBillingMode(mode: string): string {
	return mode === "session_package" ? "single_session" : mode;
}

export function billingModeLabel(mode: string): string {
	switch (normalizeBillingMode(mode)) {
		case "monthly":
			return "Месячный";
		case "single_session":
			return "Разовое";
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

export function formatPaymentAthleteMeta(
	row: PaymentOverviewAthleteV1,
	segment: PaymentOverviewSegment
): string {
	if (segment === "subscription_expiring" && row.days_until_monthly_end != null) {
		const d = row.days_until_monthly_end;
		return `осталось ${d} ${dayRu(d)}`;
	}
	return "";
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

export function walletLedgerEntryKindLabel(
	kind: string,
	paymentRecordKind?: string | null
): string {
	switch (kind) {
		case "session_debit":
			return "Списание разового";
		case "session_debit_reversal":
			return "Отмена списания разового";
		case "payment_income":
			if (paymentRecordKind === "monthly") return "Покупка месячного";
			return "Покупка абонемента";
		case "balance_top_up":
			return "Пополнение баланса";
		default:
			return kind;
	}
}

export function walletLedgerShowsEntitlementHint(
	kind: string,
	paymentRecordKind?: string | null
): boolean {
	return kind === "payment_income" && paymentRecordKind === "monthly";
}

export function walletLedgerAmountClass(kind: string, amountCents: number): string {
	const base = "wallet-ledger-table__amount";
	if (kind === "payment_income") return `${base} wallet-ledger-table__amount--entitlement`;
	if (kind === "session_debit") return `${base} wallet-ledger-table__amount--debit`;
	if (kind === "session_debit_reversal" || kind === "balance_top_up") {
		return `${base} wallet-ledger-table__amount--credit`;
	}
	if (amountCents < 0) return `${base} wallet-ledger-table__amount--debit`;
	if (amountCents > 0) return `${base} wallet-ledger-table__amount--credit`;
	return base;
}

export function formatLedgerAmountSigned(kind: string, amountCents: number): string {
	if (kind === "payment_income") return formatCentsRubles(Math.abs(amountCents));
	const signed = kind === "session_debit" ? -Math.abs(amountCents) : amountCents;
	if (signed < 0) return `−${formatCentsRubles(signed)}`;
	if (signed > 0) return `+${formatCentsRubles(signed)}`;
	return formatCentsRubles(0);
}

export function todayIsoDate(): string {
	const d = new Date();
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${y}-${m}-${day}`;
}