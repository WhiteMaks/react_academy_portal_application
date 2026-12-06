import AthleteBillingProfileV1Response, {
	AthletePricingGroupOptionV1
} from "../../api/models/payments/AthleteBillingProfileV1Response";

/** Группы тарификации — только те, где спортсмен в составе (с API billing-profile). */
export function billingProfileGroupOptions(profile: AthleteBillingProfileV1Response): AthletePricingGroupOptionV1[] {
	return profile.pricing_group_options ?? [];
}