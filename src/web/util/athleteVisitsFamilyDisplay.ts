import AthleteBillingActivityV1 from "../../api/models/payments/AthleteBillingActivityV1";
import AthleteSubscriptionV1 from "../../api/models/payments/AthleteSubscriptionV1";
import {formatPersonName} from "./athleteDisplay";

export function familyMemberCountLabel(count: number): string {
	if (count === 1) {
		return "1 участник";
	}
	const mod10 = count % 10;
	const mod100 = count % 100;
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
		return `${count} участника`;
	}
	return `${count} участников`;
}

export function isFamilyMonthlySubscriptionPack(pack: AthleteSubscriptionV1): boolean {
	return Boolean(pack.is_family_pool) && pack.subscription_type === "monthly";
}

export function hasActiveFamilyPoolPack(packs: AthleteSubscriptionV1[]): boolean {
	return packs.some(p => isFamilyMonthlySubscriptionPack(p));
}

export function familySessionsPerMonthEstimate(
	pack: AthleteSubscriptionV1,
	memberCount: number
): number {
	const total = pack.sessions_total ?? 0;
	if (memberCount > 0 && total > 0) {
		return Math.round(total / memberCount);
	}
	return 12;
}

export type FamilySessionPackView = {
	title: string;
	badgeClass: string;
	fraction: string;
	metaSecondary: string | null;
	rosterLine: string | null;
};

export function buildFamilySessionPackView(params: {
	pack: AthleteSubscriptionV1;
	memberCount: number;
	rosterNames: string[];
	paymentOnThisCard: boolean;
}): FamilySessionPackView {
	const {pack, memberCount, rosterNames, paymentOnThisCard} = params;
	const rem = pack.sessions_remaining ?? 0;
	const total = pack.sessions_total ?? rem;
	const fraction = `${rem} / ${total}`;
	const sessionsPerMonth = familySessionsPerMonthEstimate(pack, memberCount);

	let metaSecondary: string | null = null;
	if (total > 0 && memberCount >= 2) {
		metaSecondary = `Начислено по ${total} занятий каждому (${memberCount} × ${sessionsPerMonth} зан./мес.).`;
		if (paymentOnThisCard) {
			metaSecondary += " Платёж зафиксирован на этой карточке.";
		}
	}

	const rosterLine =
		rosterNames.length > 0 ? `Семья: ${rosterNames.join(", ")}` : null;

	return {
		title: "Семейный месячный абонемент",
		badgeClass: "wallet-badge wallet-badge--family",
		fraction,
		metaSecondary,
		rosterLine
	};
}

export function sessionDebitNoteContent(item: AthleteBillingActivityV1): {
	group: string | null;
	participant: string | null;
} {
	const group = item.group_name?.trim() || null;
	const participant = item.charge_athlete_full_name?.trim() || null;
	return {group, participant};
}

export function formatSessionDebitNoteCell(item: AthleteBillingActivityV1): string {
	const {group, participant} = sessionDebitNoteContent(item);
	if (group && participant) {
		return `${group} — ${participant}`;
	}
	return group || participant || "—";
}

export const FAMILY_PAYMENT_HISTORY_FOOTNOTE =
	"При семейном тарифе в ленте каждого участника связи показываются все списания семьи за одну явку (по строке на каждого). Тот же набор строк — на карточках Екатерины Смирновой и Андрея Козлова.";

export const FAMILY_SESSIONS_AGGREGATE_HINT =
	"При семейном тарифе списание на явке у одного участника уменьшает остаток у каждого участника связи на 1 занятие.";

export function buildFamilyRosterNames(params: {
	athleteFirstName: string;
	athleteLastName: string;
	athletePatronymic?: string | null;
	linkedFullNames: string[];
}): string[] {
	const self = formatPersonName(
		params.athleteLastName,
		params.athleteFirstName,
		params.athletePatronymic
	);
	const linked = [...params.linkedFullNames].sort((a, b) => a.localeCompare(b, "ru"));
	return [self, ...linked.filter(name => name !== self)];
}