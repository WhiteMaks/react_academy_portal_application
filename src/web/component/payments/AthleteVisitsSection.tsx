import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import GetAthleteBillingV1Response from "../../../api/models/payments/GetAthleteBillingV1Response";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import PostPaymentRecordV1Request from "../../../api/models/payments/PostPaymentRecordV1Request";
import AthleteSubscriptionV1 from "../../../api/models/payments/AthleteSubscriptionV1";
import {
	aggregateSessionsBadge,
	formatCentsRubles,
	formatDateRu,
	paymentHistoryMethodLabel,
	billingActivityKindLabel,
	billingActivitySessionsMeta,
	paymentRecordKindLabel,
	paymentRecordSessionsMeta,
	subscriptionPackBadgeClass,
	subscriptionPackTypeLabel
} from "../../util/paymentsDisplay";
import PaymentRecordModal from "./PaymentRecordModal";
import TariffProfileModal from "./TariffProfileModal";

export type AthleteVisitsSectionProps = {
	athleteId: string;
	athleteFirstName: string;
	athleteLastName: string;
	athletePatronymic?: string | null;
	athleteActivityStatus?: string;
	onUnauthorized: () => void;
};

const PAYMENT_HISTORY_LIMIT = 20;

const activePacks = (subscriptions: AthleteSubscriptionV1[]): AthleteSubscriptionV1[] =>
	subscriptions.filter(
		sub => sub.status === "active" && (sub.sessions_remaining ?? 0) > 0
	);

const packFraction = (sub: AthleteSubscriptionV1): string => {
	const rem = sub.sessions_remaining ?? 0;
	const total = sub.sessions_total ?? rem;
	return `${rem} / ${total}`;
};

const AthleteVisitsSection: FC<AthleteVisitsSectionProps> = ({
	athleteId,
	athleteFirstName,
	athleteLastName,
	athletePatronymic,
	athleteActivityStatus = "active",
	onUnauthorized
}) => {
	const [billing, setBilling] = useState<GetAthleteBillingV1Response | null>(null);
	const [overviewRow, setOverviewRow] = useState<PaymentOverviewAthleteV1 | null>(null);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [paymentOpen, setPaymentOpen] = useState(false);
	const [tariffOpen, setTariffOpen] = useState(false);
	const [recordSubmitting, setRecordSubmitting] = useState(false);
	const [recordBanner, setRecordBanner] = useState<string | null>(null);

	const loadBilling = useCallback(async () => {
		setLoading(true);
		setLoadError(null);
		const service = AcademyPortalService.getInstance();
		try {
			const [billingData, profile] = await Promise.all([
				service.getAthleteBillingV1(athleteId, {payment_limit: PAYMENT_HISTORY_LIMIT}),
				service.getAthleteBillingProfileV1(athleteId)
			]);
			setBilling(billingData);
			const groupName =
				profile.pricing_group_options?.find(g => g.id === profile.pricing_group_id)?.name ?? null;
			const packs = activePacks(billingData.subscriptions);
			const headPack = packs[0];
			setOverviewRow({
				athlete_id: billingData.athlete_id,
				first_name: athleteFirstName,
				last_name: athleteLastName,
				patronymic: athletePatronymic ?? null,
				pricing_group_id: profile.pricing_group_id ?? null,
				pricing_group_name: groupName,
				billing_mode: profile.billing_mode,
				sessions_remaining: billingData.sessions_remaining,
				training_access_when_in_debt: profile.training_access_when_in_debt,
				active_batches_count: packs.length,
				activity_status: athleteActivityStatus,
				head_subscription_type: headPack?.subscription_type ?? null,
				head_sessions_remaining: headPack?.sessions_remaining ?? null,
				head_sessions_total: headPack?.sessions_total ?? null
			});
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setBilling(null);
			setOverviewRow(null);
			setLoadError("Не удалось загрузить посещения и оплаты. Проверьте соединение и попробуйте снова.");
		} finally {
			setLoading(false);
		}
	}, [athleteActivityStatus, athleteFirstName, athleteId, athleteLastName, athletePatronymic, onUnauthorized]);

	useEffect(() => {
		void loadBilling();
	}, [loadBilling]);

	const packs = useMemo(
		() => (billing ? activePacks(billing.subscriptions) : []),
		[billing]
	);

	const aggregateBadge = billing
		? aggregateSessionsBadge(billing.sessions_remaining)
		: {className: "wallet-badge wallet-badge--muted", label: "—"};

	const handleRecordSubmit = (body: PostPaymentRecordV1Request) => {
		setRecordBanner(null);
		setRecordSubmitting(true);
		const service = AcademyPortalService.getInstance();
		void service
			.postPaymentRecordV1(body)
			.then(() => {
				setPaymentOpen(false);
				void loadBilling();
			})
			.catch(error => {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
				setRecordBanner("Не удалось зафиксировать оплату. Проверьте поля и попробуйте снова.");
			})
			.finally(() => setRecordSubmitting(false));
	};

	return (
		<section className="athletes-detail__visits-section" aria-labelledby="visits-section-title">
			<header className="athletes-detail__visits-head">
				<div>
					<h2 id="visits-section-title">Посещения и оплаты</h2>
					<p className="athletes-detail__visits-sub">
						Остаток занятий, действующие оплаты, платежи и списания за тренировки
					</p>
				</div>
				<div className="athletes-detail__visits-actions">
					<button
						type="button"
						className="btn btn--small btn--gold"
						disabled={loading || !overviewRow}
						onClick={() => {
							setRecordBanner(null);
							setPaymentOpen(true);
						}}
					>
						Зафиксировать оплату
					</button>
					<button
						type="button"
						className="btn btn--small"
						disabled={loading || !overviewRow}
						onClick={() => setTariffOpen(true)}
					>
						Тариф
					</button>
				</div>
			</header>

			<div
				className={
					loading
						? "athletes-detail__visits-card athletes-detail__billing-card--loading"
						: "athletes-detail__visits-card"
				}
			>
				{loading ? (
					<div className="athletes-detail__loading" role="status" aria-live="polite">
						<div className="data-table__spinner" aria-hidden="true"/>
						<p className="athletes-detail__loading-text">Загрузка посещений…</p>
					</div>
				) : null}
				{loadError ? (
					<p className="academy-alert academy-alert--error" role="alert">
						{loadError}{" "}
						<button type="button" className="btn btn--small" onClick={() => void loadBilling()}>
							Повторить
						</button>
					</p>
				) : null}
				{billing && !loadError ? (
					<>
						<dl className="sessions-aggregate-strip" aria-label="Остаток посещений">
							<div className="sessions-aggregate-strip__main">
								<dt>Всего осталось</dt>
								<dd className="sessions-aggregate-strip__value">
									<span className={aggregateBadge.className}>
										{aggregateBadge.showIcon ? (
											<span className="wallet-badge__icon" aria-hidden="true">
												!
											</span>
										) : null}
										{aggregateBadge.label}
									</span>
								</dd>
							</div>
							<div className="sessions-aggregate-strip__hint">
								<p className="billing-profile__hint">
									Сколько занятий осталось по всем неизрасходованным оплатам. При отметке «Пришёл»
									списывается одно занятие.
								</p>
							</div>
						</dl>

						<h3 className="athletes-detail__visits-block-title">Действующие оплаты</h3>
						{packs.length === 0 ? (
							<p className="data-table__meta">Нет неизрасходованных оплат</p>
						) : (
							<ul className="session-packs">
								{packs.map(pack => (
									<li
										key={pack.id}
										className={`session-pack session-pack--${pack.subscription_type === "monthly" ? "monthly" : "purchase"}`}
									>
										<div>
											<p className="session-pack__type">
												{subscriptionPackTypeLabel(pack.subscription_type)}{" "}
												<span className={subscriptionPackBadgeClass(pack.subscription_type)}>
													{packFraction(pack)}
												</span>
											</p>
											{pack.valid_from ? (
												<p className="session-pack__meta">
													Оплата <time dateTime={pack.valid_from}>{formatDateRu(pack.valid_from)}</time>
													{pack.sessions_total != null
														? ` · начислено ${pack.sessions_total} занятий`
														: null}
												</p>
											) : (
												<p className="session-pack__meta">Действующая оплата</p>
											)}
										</div>
									</li>
								))}
							</ul>
						)}

						<h3 className="athletes-detail__visits-block-title">
							История операций{" "}
							<span className="data-table__meta">
								({(billing.activity ?? []).length} записей)
							</span>
						</h3>
						<div className="data-table-wrap data-table-wrap--stacked payment-history-wrap">
							<table className="data-table payment-history-table">
								<colgroup>
									<col className="payment-history-col payment-history-col--date"/>
									<col className="payment-history-col payment-history-col--kind"/>
									<col className="payment-history-col payment-history-col--amount"/>
									<col className="payment-history-col payment-history-col--method"/>
									<col className="payment-history-col payment-history-col--note"/>
								</colgroup>
								<thead>
									<tr>
										<th scope="col">Дата</th>
										<th scope="col">Вид</th>
										<th scope="col">Сумма</th>
										<th scope="col">Способ</th>
										<th scope="col">Примечание</th>
									</tr>
								</thead>
								<tbody>
									{(billing.activity ?? []).length === 0 ? (
										<tr>
											<td colSpan={5} className="data-table__meta">
												Операций пока нет
											</td>
										</tr>
									) : (
										(billing.activity ?? []).map(item => {
											const isPayment = item.type === "payment";
											const isDebit = item.type === "session_debit";
											const meta = billingActivitySessionsMeta(
												item.type,
												item.kind,
												item.sessions_count,
												item.sessions_delta
											);
											const isDelta = isPayment && item.kind === "adjustment";
											const rowKey = isPayment
												? `payment-${item.payment_id}`
												: `charge-${item.charge_id}`;
											const displayDate = isDebit
												? item.session_date
												: item.paid_at;
											return (
												<tr key={rowKey}>
													<td data-label="Дата">
														{displayDate ? (
															<time dateTime={displayDate}>
																{formatDateRu(displayDate)}
															</time>
														) : (
															"—"
														)}
													</td>
													<td data-label="Вид">
														{billingActivityKindLabel(item.type, item.kind)}
														{meta ? (
															<span
																className={
																	isDelta || (isDebit && meta.startsWith("-"))
																		? "payment-history-table__delta"
																		: "payment-history-table__meta"
																}
															>
																{meta}
															</span>
														) : null}
													</td>
													<td
														className="payment-history-table__amount"
														data-label="Сумма"
													>
														{isPayment && item.amount_cents != null
															? formatCentsRubles(item.amount_cents)
															: "—"}
													</td>
													<td data-label="Способ">
														{isPayment && item.method
															? paymentHistoryMethodLabel(item.method)
															: "—"}
													</td>
													<td data-label="Примечание">
														{isDebit
															? item.group_name?.trim() || "—"
															: item.note?.trim() || "—"}
													</td>
												</tr>
											);
										})
									)}
								</tbody>
							</table>
						</div>
					</>
				) : null}
			</div>

			<PaymentRecordModal
				open={paymentOpen}
				row={overviewRow}
				submitting={recordSubmitting}
				bannerError={recordBanner}
				onClose={() => {
					setPaymentOpen(false);
					setRecordBanner(null);
				}}
				onSubmit={handleRecordSubmit}
				onUnauthorized={onUnauthorized}
			/>

			<TariffProfileModal
				open={tariffOpen}
				row={overviewRow}
				onClose={() => setTariffOpen(false)}
				onSaved={() => void loadBilling()}
				onUnauthorized={onUnauthorized}
			/>
		</section>
	);
};

export default AthleteVisitsSection;