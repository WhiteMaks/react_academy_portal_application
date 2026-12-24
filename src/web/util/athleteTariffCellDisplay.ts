import AthleteBillingSummaryV1 from "../../api/models/athlete/AthleteBillingSummaryV1";
import {billingModeLabel, formatCentsRubles, normalizeBillingMode} from "./paymentsDisplay";

const NBSP = "\u00a0";

export type AthleteTariffCellView = {
	mode: string;
	override: string | null;
	amount: string;
	exempt: boolean;
};

/** Подписи как в BillingProfileFields (select «Тариф»). */
export function tariffOverrideListLabel(tariffOverride: string): string {
	switch (tariffOverride) {
		case "inherit_group":
			return "Как у группы";
		case "custom":
			return "Своя цена";
		case "multiplier":
			return "Скидка / надбавка";
		case "exempt":
			return "Бесплатно";
		case "family":
			return "Семейный";
		default:
			return tariffOverride;
	}
}

function tariffAmountSuffix(summary: AthleteBillingSummaryV1): string {
	if (summary.amount_label === "per_session") {
		return `${NBSP}/${NBSP}занятие`;
	}
	if (summary.amount_label === "per_month") {
		return `${NBSP}/${NBSP}мес`;
	}
	const mode = normalizeBillingMode(summary.billing_mode_normalized || summary.billing_mode);
	return mode === "single_session" ? `${NBSP}/${NBSP}занятие` : `${NBSP}/${NBSP}мес`;
}

export function athleteTariffCellView(summary: AthleteBillingSummaryV1 | null | undefined): AthleteTariffCellView {
	if (!summary) {
		return {mode: "—", override: null, amount: "—", exempt: false};
	}
	if (summary.tariff_override === "exempt") {
		return {mode: "Бесплатно", override: null, amount: formatCentsRubles(0), exempt: true};
	}
	const mode = billingModeLabel(summary.billing_mode_normalized || summary.billing_mode);
	const override = tariffOverrideListLabel(summary.tariff_override || "inherit_group");
	const amount = `${formatCentsRubles(summary.unit_amount_cents)}${tariffAmountSuffix(summary)}`;
	return {mode, override, amount, exempt: false};
}