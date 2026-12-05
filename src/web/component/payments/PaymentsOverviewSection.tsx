import React, {FC, Fragment} from "react";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import {formatPersonName} from "../../util/athleteDisplay";
import {
	PaymentOverviewSegment,
	billingModeLabel,
	formatCentsRublesSigned,
	formatDateRu,
	formatPaymentAthleteMeta,
	personInitials,
	trainingAccessClass,
	trainingAccessLabel
} from "../../util/paymentsDisplay";

type SegmentConfig = {
	segment: PaymentOverviewSegment;
	segmentRowClass: string;
	sectionClass?: string;
	countMuted?: boolean;
	titleId: string;
	title: string;
	subtitle: string;
	emptyText: string;
	rows: PaymentOverviewAthleteV1[];
};

export type PaymentsOverviewSectionProps = {
	negativeBalance: PaymentOverviewAthleteV1[];
	subscriptionExpiring: PaymentOverviewAthleteV1[];
	noCoverage: PaymentOverviewAthleteV1[];
	onAcceptPayment: (row: PaymentOverviewAthleteV1) => void;
	onTariff: (row: PaymentOverviewAthleteV1) => void;
};

const TABLE_HEADERS = (
	<>
		<th scope="col">Спортсмен</th>
		<th scope="col">Группа тарификации</th>
		<th scope="col">Режим</th>
		<th scope="col">Баланс</th>
		<th scope="col">Месячный до</th>
		<th scope="col">Допуск при долге</th>
		<th scope="col">
			<span className="visually-hidden">Действия</span>
		</th>
	</>
);

const OverviewDataRow: FC<{
	row: PaymentOverviewAthleteV1;
	segment: PaymentOverviewSegment;
	onAcceptPayment: (row: PaymentOverviewAthleteV1) => void;
	onTariff: (row: PaymentOverviewAthleteV1) => void;
}> = ({row, segment, onAcceptPayment, onTariff}) => {
	const name = formatPersonName(row.first_name, row.last_name, row.patronymic);
	const meta = formatPaymentAthleteMeta(row, segment);
	const balanceClass =
		row.balance_cents < 0
			? "payments-overview-table__money payments-overview-table__money--negative"
			: "payments-overview-table__money";

	const monthlyCell = row.monthly_valid_until ? (
		<>
			<time dateTime={row.monthly_valid_until}>{formatDateRu(row.monthly_valid_until)}</time>
			{segment === "subscription_expiring" ? (
				<span className="wallet-badge wallet-badge--monthly" title="безлимит посещений">
					безлимит
				</span>
			) : null}
		</>
	) : (
		<span className="data-table__meta">—</span>
	);

	return (
		<tr>
			<td className="data-table__cell-primary" data-label="Спортсмен">
				<div className="data-table__person" title={name}>
					<span className="data-table__mini-avatar" aria-hidden="true">
						{personInitials(row.first_name, row.last_name)}
					</span>
					<span className="data-table__person-main">
						<span className="data-table__person-line">{name}</span>
						{meta ? <span className="data-table__meta">{meta}</span> : null}
					</span>
				</div>
			</td>
			<td data-label="Группа тарификации">{row.pricing_group_name ?? "—"}</td>
			<td className="payments-overview-table__mode" data-label="Режим">
				{billingModeLabel(row.billing_mode)}
			</td>
			<td className={balanceClass} data-label="Баланс">
				{formatCentsRublesSigned(row.balance_cents)}
			</td>
			<td className="payments-overview-table__subscription" data-label="Месячный до">
				{monthlyCell}
			</td>
			<td data-label="Допуск при долге">
				<span className={`data-table__status ${trainingAccessClass(row.training_access_when_in_debt)}`}>
					{trainingAccessLabel(row.training_access_when_in_debt)}
				</span>
			</td>
			<td className="payments-row-actions" data-label="Действия">
				<button
					type="button"
					className="btn btn--small btn--gold"
					aria-haspopup="dialog"
					onClick={() => onAcceptPayment(row)}
				>
					Принять оплату
				</button>
				<button type="button" className="btn btn--small" aria-haspopup="dialog" onClick={() => onTariff(row)}>
					Тариф
				</button>
			</td>
		</tr>
	);
};

const PaymentsOverviewSection: FC<PaymentsOverviewSectionProps> = ({
	negativeBalance,
	subscriptionExpiring,
	noCoverage,
	onAcceptPayment,
	onTariff
}) => {
	const segments: SegmentConfig[] = [
		{
			segment: "negative_balance",
			segmentRowClass: "payments-overview-table__segment payments-overview-table__segment--negative",
			sectionClass: "payments-segment payments-segment--negative",
			titleId: "payments-negative-title",
			title: "Минус на балансе",
			subtitle: "Долг за разовые списания после явки",
			emptyText: "Нет спортсменов с отрицательным балансом",
			rows: negativeBalance
		},
		{
			segment: "no_coverage",
			segmentRowClass: "payments-overview-table__segment payments-overview-table__segment--no-coverage",
			sectionClass: "payments-segment payments-segment--no-coverage",
			countMuted: true,
			titleId: "payments-no-coverage-title",
			title: "Нет покрытия",
			subtitle: "Нет месячного абонемента или баланса на разовое — явка с предупреждением",
			emptyText: "Все спортсмены с активным покрытием",
			rows: noCoverage
		},
		{
			segment: "subscription_expiring",
			segmentRowClass: "payments-overview-table__segment payments-overview-table__segment--expiring",
			sectionClass: "payments-segment payments-segment--expiring",
			titleId: "payments-expiring-title",
			title: "Абонемент скоро закончится",
			subtitle: "До конца месячного — не больше 5 дней",
			emptyText: "Нет истекающих месячных абонементов",
			rows: subscriptionExpiring
		}
	];

	const totalRows = segments.reduce((sum, item) => sum + item.rows.length, 0);

	if (totalRows === 0) {
		return (
			<div className="payments-segments">
				{segments.map(item => (
					<section
						key={item.segment}
						className={item.sectionClass}
						aria-labelledby={item.titleId}
					>
						<header className="payments-segment__head">
							<div>
								<h2 className="payments-segment__title" id={item.titleId}>
									{item.title}
									<span
										className={
											item.countMuted
												? "payments-segment__count payments-segment__count--muted"
												: "payments-segment__count"
										}
									>
										0
									</span>
								</h2>
								<p className="payments-segment__sub">{item.subtitle}</p>
							</div>
						</header>
						<p className="payments-segment__empty" role="status">
							{item.emptyText}
						</p>
					</section>
				))}
			</div>
		);
	}

	return (
		<div className="payments-segments" id="payments-segments">
			<div
				className="data-table-wrap data-table-wrap--stacked payments-overview-table-wrap"
				aria-labelledby="payments-overview-caption"
			>
				<p id="payments-overview-caption" className="visually-hidden">
					Сводка по кошельку: три приоритетных группы в одной таблице
				</p>
				<table className="data-table payments-overview-table">
					<colgroup>
						<col className="payments-col payments-col--athlete"/>
						<col className="payments-col payments-col--group"/>
						<col className="payments-col payments-col--mode"/>
						<col className="payments-col payments-col--balance"/>
						<col className="payments-col payments-col--monthly"/>
						<col className="payments-col payments-col--access"/>
						<col className="payments-col payments-col--actions"/>
					</colgroup>
					<thead>
						<tr>{TABLE_HEADERS}</tr>
					</thead>
					<tbody>
						{segments.map(item => (
							<Fragment key={item.segment}>
								<tr className={item.segmentRowClass}>
									<td colSpan={7}>
										<div className="payments-segment__head">
											<div>
												<h2 className="payments-segment__title" id={item.titleId}>
													{item.title}
													<span
														className={
															item.countMuted
																? "payments-segment__count payments-segment__count--muted"
																: "payments-segment__count"
														}
														aria-label={`${item.rows.length} спортсмена`}
													>
														{item.rows.length}
													</span>
												</h2>
												<p className="payments-segment__sub">{item.subtitle}</p>
											</div>
										</div>
									</td>
								</tr>
								{item.rows.length === 0 ? (
									<tr className="payments-overview-table__segment-empty">
										<td colSpan={7}>
											<p className="payments-segment__empty" role="status">
												{item.emptyText}
											</p>
										</td>
									</tr>
								) : (
									item.rows.map(row => (
										<OverviewDataRow
											key={`${item.segment}-${row.athlete_id}`}
											row={row}
											segment={item.segment}
											onAcceptPayment={onAcceptPayment}
											onTariff={onTariff}
										/>
									))
								)}
							</Fragment>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default PaymentsOverviewSection;