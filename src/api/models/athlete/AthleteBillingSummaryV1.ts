export type AthleteBillingAmountLabel = "per_month" | "per_session";

import type {TariffOverrideV1} from "../TariffOverrideV1";

export type TariffOverrideKind = TariffOverrideV1;

export default interface AthleteBillingSummaryV1 {
	billing_mode: string;
	billing_mode_normalized: string;
	pricing_group_id: number;
	pricing_group_name: string;
	tariff_override: TariffOverrideKind | string;
	unit_amount_cents: number;
	amount_label: AthleteBillingAmountLabel | string;
}