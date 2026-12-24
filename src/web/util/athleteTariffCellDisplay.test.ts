import AthleteBillingSummaryV1 from "../../api/models/athlete/AthleteBillingSummaryV1";
import {athleteTariffCellView} from "./athleteTariffCellDisplay";

const baseSummary = (overrides: Partial<AthleteBillingSummaryV1> = {}): AthleteBillingSummaryV1 => ({
	billing_mode: "monthly",
	billing_mode_normalized: "monthly",
	pricing_group_id: 1,
	pricing_group_name: "Дети",
	tariff_override: "inherit_group",
	unit_amount_cents: 450_000,
	amount_label: "per_month",
	...overrides
});

describe("athleteTariffCellView", () => {
	it("shows monthly mode and per-month amount", () => {
		const view = athleteTariffCellView(baseSummary());
		expect(view.mode).toBe("Месячный");
		expect(view.override).toBe("Как у группы");
		expect(view.amount).toBe("4\u00a0500\u00a0₽\u00a0/\u00a0мес");
		expect(view.exempt).toBe(false);
	});

	it("shows multiplier override label", () => {
		const view = athleteTariffCellView(baseSummary({tariff_override: "multiplier"}));
		expect(view.override).toBe("Скидка / надбавка");
	});

	it("shows family override and monthly amount", () => {
		const view = athleteTariffCellView(
			baseSummary({
				tariff_override: "family",
				unit_amount_cents: 1_200_000,
				amount_label: "per_month"
			})
		);
		expect(view.mode).toBe("Месячный");
		expect(view.override).toBe("Семейный");
		expect(view.amount).toBe("12\u00a0000\u00a0₽\u00a0/\u00a0мес");
	});

	it("shows single_session mode and per-session amount", () => {
		const view = athleteTariffCellView(
			baseSummary({
				billing_mode: "single_session",
				billing_mode_normalized: "single_session",
				unit_amount_cents: 120_000,
				amount_label: "per_session"
			})
		);
		expect(view.mode).toBe("Разовая предоплата");
		expect(view.amount).toBe("1\u00a0200\u00a0₽\u00a0/\u00a0занятие");
	});

	it("shows exempt labels without period suffix", () => {
		const view = athleteTariffCellView(
			baseSummary({
				tariff_override: "exempt",
				unit_amount_cents: 0
			})
		);
		expect(view.mode).toBe("Бесплатно");
		expect(view.amount).toBe("0\u00a0₽");
		expect(view.override).toBeNull();
		expect(view.exempt).toBe(true);
	});

	it("shows zero monthly amount with suffix", () => {
		const view = athleteTariffCellView(baseSummary({unit_amount_cents: 0}));
		expect(view.amount).toBe("0\u00a0₽\u00a0/\u00a0мес");
	});
});