/** Значения `tariff_override` из API (billing-profile, list filter). */
export type TariffOverrideV1 =
	| "inherit_group"
	| "exempt"
	| "custom"
	| "multiplier"
	| "family";

export const TARIFF_OVERRIDE_V1_VALUES: readonly TariffOverrideV1[] = [
	"inherit_group",
	"custom",
	"multiplier",
	"exempt",
	"family"
] as const;