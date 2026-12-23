/** Mirrors `root.compute_family_monthly_due_cents_v1` slot logic (display only; due from API). */

export function familyMemberSlotCents(
	monthlyDefaultCents: number,
	familyDiscountCents: number,
	slotIndex: number
): number {
	const raw = monthlyDefaultCents - slotIndex * familyDiscountCents;
	return raw > 0 ? raw : 0;
}

export function familyMonthlyDuePerMonthCents(
	monthlyDefaultCents: number,
	familyDiscountCents: number,
	memberCount: number
): number {
	let sum = 0;
	for (let i = 0; i < memberCount; i++) {
		sum += familyMemberSlotCents(monthlyDefaultCents, familyDiscountCents, i);
	}
	return sum;
}