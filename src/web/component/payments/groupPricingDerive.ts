import {centsToRublesString, rublesStringToCents} from "./billingProfileFormUtils";

/** Демо в design/pages/groups-detail.html: 3500 ₽ / 450 ₽ */
export const DEFAULT_PACKAGE_TO_MONTHLY_RATIO = 450 / 3500;

export function pricingRatioFromRubles(monthlyRub: string, otherRub: string): number | null {
	const monthlyCents = rublesStringToCents(monthlyRub);
	const otherCents = rublesStringToCents(otherRub);
	if (monthlyCents == null || otherCents == null || monthlyCents <= 0 || otherCents < 0) {
		return null;
	}
	return otherCents / monthlyCents;
}

export function derivePackageSessionRublesFromMonthly(monthlyRub: string, ratio: number): string {
	const monthlyCents = rublesStringToCents(monthlyRub);
	if (monthlyCents == null || monthlyCents <= 0) return "";
	const packageCents = Math.round(monthlyCents * ratio);
	if (packageCents <= 0) return "";
	return centsToRublesString(packageCents);
}