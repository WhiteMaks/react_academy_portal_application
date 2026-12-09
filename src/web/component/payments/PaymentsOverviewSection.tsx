import React, {FC, Fragment} from "react";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import {formatPersonName} from "../../util/athleteDisplay";
import {
	PaymentOverviewSegment,
	billingModeLabel,
	overviewActiveBatchesView,
	overviewSessionsBadge,
	personInitials,
	trainingAccessClass,
	trainingAccessLabel
} from "../../util/paymentsDisplay";

type SegmentConfig = {
	segment: PaymentOverviewSegment;
	segmentRowClass: string;
	sectionClass?: string;
	titleId: string;
	title: string;
	subtitle: string;
	emptyText: string;
	rows: PaymentOverviewAthleteV1[];
};

export type PaymentsOverviewSectionProps = {
	sessionsLow: PaymentOverviewAthleteV1[];
	noSessions: PaymentOverviewAthleteV1[];
	onAcceptPayment: (row: PaymentOverviewAthleteV1) => void;
	onTariff: (row: PaymentOverviewAthleteV1) => void;
};

const TABLE_HEADERS = (
	<>
		<th scope="col">Спортсмен</th>
		<th scope="col">Группа тарификации</th>
		<th scope="col">Режим</th>
		<th scope="col">Осталось занятий</th>
		<th scope="col">По оплате</th>
		<th scope="col">Допуск при нуле</th>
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
	const sessionsBadge = overviewSessionsBadge(row.sessions_remaining, segment);
	const packsView = overviewActiveBatchesView(row, segment);

	return (
		<tr>
			<td className="data-table__cell-primary" data-label="Спортсмен">
				<div className="data-table__person" title={name}>
					<span className="data-table__mini-avatar" aria-hidden="true">
						{personInitials(row.first_name, row.last_name)}
					</span>
					<span className="data-table__person-main">
						<span className="data-table__person-line">{name}</span>
						{row.activity_status === "inactive" ? (
							<span className="wallet-badge wallet-badge--inactive">неактивен</span>
						) : null}
					</span>
				</div>
			</td>
			<td data-label="Группа тарификации">{row.pricing_group_name ?? "—"}</td>
			<td className="payments-overview-table__mode" data-label="Режим">
				{billingModeLabel(row.billing_mode)}
			</td>
			<td className="payments-overview-table__sessions" data-label="Осталось занятий">
				<span className={sessionsBadge.className} title={sessionsBadge.label}>
					{sessionsBadge.showIcon ? (
						<span className="wallet-badge__icon" aria-hidden="true">
							!
						</span>
					) : null}
					{sessionsBadge.label}
				</span>
			</td>
			<td className="payments-overview-table__packs" data-label="По оплате">
				{packsView.kind === "meta" ? (
					<span className="data-table__meta">{packsView.text}</span>
				) : (
					<>
						<span className={packsView.className}>{packsView.label}</span>
						{packsView.meta ? <span className="data-table__meta">{packsView.meta}</span> : null}
					</>
				)}
			</td>
			<td data-label="Допуск при нуле">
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
					Зафиксировать оплату
				</button>
				<button type="button" className="btn btn--small" aria-haspopup="dialog" onClick={() => onTariff(row)}>
					Тариф
				</button>
			</td>
		</tr>
	);
};

const PaymentsOverviewSection: FC<PaymentsOverviewSectionProps> = ({
	sessionsLow,
	noSessions,
	onAcceptPayment,
	onTariff
}) => {
	const segments: SegmentConfig[] = [
		{
			segment: "no_sessions",
			segmentRowClass: "payments-overview-table__segment payments-overview-table__segment--no-sessions",
			sectionClass: "payments-segment payments-segment--no-sessions",
			titleId: "payments-no-sessions-title",
			title: "Нет посещений",
			subtitle: "Не осталось занятий — «Пришёл» можно отметить только с предупреждением",
			emptyText: "Нет спортсменов с нулевым остатком занятий",
			rows: noSessions
		},
		{
			segment: "sessions_low",
			segmentRowClass: "payments-overview-table__segment payments-overview-table__segment--sessions-low",
			sectionClass: "payments-segment payments-segment--sessions-low",
			titleId: "payments-sessions-low-title",
			title: "Мало посещений",
			subtitle: "Осталось не больше двух занятий",
			emptyText: "Нет спортсменов с малым остатком занятий",
			rows: sessionsLow
		}
	];

	const totalRows = segments.reduce((sum, item) => sum + item.rows.length, 0);

	if (totalRows === 0) {
		return (
			<div className="payments-segments">
				{segments.map(item => (
					<section key={item.segment} className={item.sectionClass} aria-labelledby={item.titleId}>
						<header className="payments-segment__head">
							<div>
								<h2 className="payments-segment__title" id={item.titleId}>
									{item.title}
									<span className="payments-segment__count">0</span>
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
					Сводка по остатку занятий: нет занятий и мало занятий
				</p>
				<table className="data-table payments-overview-table">
					<colgroup>
						<col className="payments-col payments-col--athlete"/>
						<col className="payments-col payments-col--group"/>
						<col className="payments-col payments-col--mode"/>
						<col className="payments-col payments-col--sessions"/>
						<col className="payments-col payments-col--packs"/>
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
														className="payments-segment__count"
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