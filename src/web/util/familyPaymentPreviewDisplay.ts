import AthleteFamilyContextV1Response from "../../api/models/payments/AthleteFamilyContextV1Response";
import {formatCentsRubles} from "./paymentsDisplay";
import {familyMemberSlotCents} from "./familyMonthlyDueCents";

export function familyPaymentSessionsFormula(
	memberCount: number,
	sessionsPerMonth: number,
	months: number
): string {
	return `${memberCount} × ${sessionsPerMonth} зан./мес. × ${months} мес.`;
}

export function familyPaymentSlotsBreakdownLine(
	monthlyDefaultCents: number,
	familyDiscountCents: number,
	memberCount: number
): string {
	const parts: string[] = [];
	for (let i = 0; i < memberCount; i++) {
		parts.push(formatCentsRubles(familyMemberSlotCents(monthlyDefaultCents, familyDiscountCents, i)));
	}
	return parts.join(" + ");
}

export type FamilyPaymentPreviewView = {
	totalCents: number;
	months: number;
	slotsBreakdownLine: string;
	sessionsEach: number;
	sessionsFormula: string;
};

export function familyPaymentPreviewView(
	ctx: AthleteFamilyContextV1Response
): FamilyPaymentPreviewView | null {
	if (!ctx.family_tariff_active || ctx.member_count < 2) return null;
	const months = ctx.months_count > 0 ? ctx.months_count : 1;
	return {
		totalCents: ctx.monthly_due_cents,
		months,
		slotsBreakdownLine: familyPaymentSlotsBreakdownLine(
			ctx.monthly_default_cents,
			ctx.family_discount_cents,
			ctx.member_count
		),
		sessionsEach: ctx.sessions_each_member,
		sessionsFormula: familyPaymentSessionsFormula(
			ctx.member_count,
			ctx.sessions_per_month,
			months
		)
	};
}