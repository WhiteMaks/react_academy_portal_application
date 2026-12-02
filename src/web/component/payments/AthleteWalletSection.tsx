import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import GetAthleteWalletV1Response from "../../../api/models/payments/GetAthleteWalletV1Response";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import PostPaymentRecordV1Request from "../../../api/models/payments/PostPaymentRecordV1Request";
import AthleteSubscriptionV1 from "../../../api/models/payments/AthleteSubscriptionV1";
import {findAthleteInPaymentsOverview} from "../../../api/util/findAthletePaymentOverview";
import {formatDateRu} from "../../util/athleteDisplay";
import {
	formatCentsRublesSigned,
	formatLedgerAmountSigned,
	paymentMethodLabel,
	walletLedgerAmountClass,
	walletLedgerEntryKindLabel,
	walletLedgerShowsEntitlementHint
} from "../../util/paymentsDisplay";
import PaymentRecordModal from "./PaymentRecordModal";

const LEDGER_PAGE = 20;
const LEDGER_MAX = 100;
const LOAD_ERROR = "Не удалось загрузить кошелёк. Проверьте соединение и попробуйте снова.";
const RECORD_ERROR = "Не удалось зафиксировать оплату. Проверьте поля и попробуйте снова.";

export type AthleteWalletSectionProps = {
	athleteId: string;
	athleteFirstName: string;
	athleteLastName: string;
	athletePatronymic?: string | null;
	onUnauthorized: () => void;
};

const ledgerPaymentMethod = (entry: GetAthleteWalletV1Response["ledger"][number]): string => {
	if (entry.entry_kind === "session_debit" || entry.entry_kind === "session_debit_reversal") {
		return "—";
	}
	if (entry.payment_method) {
		return paymentMethodLabel(entry.payment_method);
	}
	return "—";
};

const subscriptionBadge = (sub: AthleteSubscriptionV1): React.ReactNode => {
	if (sub.subscription_type === "monthly") {
		return (
			<span className="wallet-badge wallet-badge--monthly" title="безлимит посещений">
				безлимит
			</span>
		);
	}
	return null;
};

const AthleteWalletSection: FC<AthleteWalletSectionProps> = ({
	athleteId,
	athleteFirstName,
	athleteLastName,
	athletePatronymic,
	onUnauthorized
}) => {
	const [wallet, setWallet] = useState<GetAthleteWalletV1Response | null>(null);
	const [ledgerLimit, setLedgerLimit] = useState(LEDGER_PAGE);
	const [loading, setLoading] = useState(true);
	const [ledgerLoadingMore, setLedgerLoadingMore] = useState(false);
	const [bannerError, setBannerError] = useState<string | null>(null);
	const [paymentRow, setPaymentRow] = useState<PaymentOverviewAthleteV1 | null>(null);
	const [recordOpen, setRecordOpen] = useState(false);
	const [recordSubmitting, setRecordSubmitting] = useState(false);
	const [recordBanner, setRecordBanner] = useState<string | null>(null);

	const activeSubscriptions = useMemo(
		() => (wallet?.subscriptions ?? []).filter(sub => sub.status === "active"),
		[wallet]
	);

	const ledgerShown = wallet?.ledger.length ?? 0;
	const ledgerTotal = wallet?.ledger_total_count ?? ledgerShown;
	const ledgerRemaining = Math.max(0, ledgerTotal - ledgerShown);
	const showLedgerMore = ledgerRemaining > 0 && ledgerLimit < LEDGER_MAX;

	const loadWallet = useCallback(
		async (limit: number, options?: {more?: boolean}) => {
			if (options?.more) {
				setLedgerLoadingMore(true);
			} else {
				setLoading(true);
			}
			setBannerError(null);
			const service = AcademyPortalService.getInstance();
			try {
				const data = await service.getAthleteWalletV1(athleteId, {ledger_limit: limit});
				setWallet(data);
			} catch (error) {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
				if (!options?.more) {
					setWallet(null);
				}
				setBannerError(LOAD_ERROR);
			} finally {
				if (options?.more) {
					setLedgerLoadingMore(false);
				} else {
					setLoading(false);
				}
			}
		},
		[athleteId, onUnauthorized]
	);

	useEffect(() => {
		setLedgerLimit(LEDGER_PAGE);
		void loadWallet(LEDGER_PAGE);
	}, [athleteId, loadWallet]);

	const loadMoreLedger = () => {
		const next = Math.min(ledgerLimit + LEDGER_PAGE, LEDGER_MAX);
		setLedgerLimit(next);
		void loadWallet(next, {more: true});
	};

	const openPaymentModal = async () => {
		const service = AcademyPortalService.getInstance();
		setRecordBanner(null);
		try {
			const overview = await service.getPaymentsOverviewV1({include_inactive: true});
			const athleteIdNum = Number(athleteId);
			let row = Number.isFinite(athleteIdNum)
				? findAthleteInPaymentsOverview(overview, athleteIdNum)
				: undefined;
			if (!row) {
				const profile = await service.getAthleteBillingProfileV1(athleteId);
				row = {
					athlete_id: athleteIdNum,
					first_name: athleteFirstName,
					last_name: athleteLastName,
					patronymic: athletePatronymic,
					pricing_group_id: profile.pricing_group_id,
					billing_mode: profile.billing_mode,
					balance_cents: wallet?.balance_cents ?? 0,
					training_access_when_in_debt: profile.training_access_when_in_debt
				};
			}
			setPaymentRow(row);
			setRecordOpen(true);
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") onUnauthorized();
		}
	};

	const handleRecordSubmit = (body: PostPaymentRecordV1Request) => {
		setRecordSubmitting(true);
		setRecordBanner(null);
		const service = AcademyPortalService.getInstance();
		void service
			.postPaymentRecordV1(body)
			.then(() => {
				setRecordOpen(false);
				setPaymentRow(null);
				void loadWallet(ledgerLimit);
			})
			.catch(error => {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
				setRecordBanner(RECORD_ERROR);
			})
			.finally(() => setRecordSubmitting(false));
	};

	const balanceClass =
		wallet && wallet.balance_cents < 0
			? "wallet-balance-strip__value wallet-balance-strip__value--negative"
			: "wallet-balance-strip__value";

	return (
		<section className="athletes-detail__wallet-section" aria-labelledby="wallet-section-title">
			<header className="athletes-detail__wallet-head">
				<div>
					<h2 id="wallet-section-title">Кошелёк и абонементы</h2>
					<p className="athletes-detail__wallet-sub">
						Баланс для разовых списаний; месячный абонемент — отдельно от баланса.
					</p>
				</div>
				<button type="button" className="btn btn--small btn--gold" onClick={() => void openPaymentModal()}>
					Принять оплату
				</button>
			</header>

			{bannerError ? (
				<p className="academy-alert academy-alert--error" role="alert">
					{bannerError}{" "}
					<button type="button" className="btn btn--small" onClick={() => void loadWallet(ledgerLimit)}>
						Повторить
					</button>
				</p>
			) : null}

			<div
				className={
					loading
						? "athletes-detail__wallet-card athletes-detail__billing-card--loading"
						: "athletes-detail__wallet-card"
				}
				aria-busy={loading || undefined}
			>
				{loading ? (
					<div className="athletes-detail__loading" role="status" aria-live="polite">
						<div className="data-table__spinner" aria-hidden="true"/>
						<p className="athletes-detail__loading-text">Загрузка кошелька…</p>
					</div>
				) : null}

				{wallet ? (
					<>
						<dl className="wallet-balance-strip" aria-label="Текущий баланс">
							<div className="wallet-balance-strip__main">
								<dt>Баланс кошелька</dt>
								<dd className={balanceClass}>{formatCentsRublesSigned(wallet.balance_cents)}</dd>
							</div>
							{wallet.balance_cents < 0 ? (
								<div className="wallet-balance-strip__hint">
									<p className="billing-profile__hint">
										Отрицательный баланс = долг за разовые занятия. Пополнение — «Пополнение баланса» или разовые занятия.
									</p>
								</div>
							) : null}
						</dl>

						<h3 className="athletes-detail__wallet-block-title">Активные абонементы</h3>
						{activeSubscriptions.length === 0 ? (
							<p className="data-table__meta">Нет активных абонементов</p>
						) : (
							<ul className="wallet-subscriptions" role="list">
								{activeSubscriptions.map(sub => (
									<li
										key={sub.id}
										className="wallet-subscription wallet-subscription--monthly"
									>
										<div>
											<p className="wallet-subscription__type">
												Месячный {subscriptionBadge(sub)}
											</p>
											{sub.valid_from && sub.valid_until ? (
												<p className="wallet-subscription__dates">
													<time dateTime={sub.valid_from}>{formatDateRu(sub.valid_from)}</time>
													{" — "}
													<time dateTime={sub.valid_until}>{formatDateRu(sub.valid_until)}</time>
												</p>
											) : null}
										</div>
									</li>
								))}
							</ul>
						)}

						<h3 className="athletes-detail__wallet-block-title">
							Последние операции{" "}
							<span className="data-table__meta">
								(показано {ledgerShown} из {ledgerTotal})
							</span>
						</h3>
						<div className="data-table-wrap wallet-ledger-wrap">
							<table className="data-table wallet-ledger-table">
								<colgroup>
									<col className="wallet-ledger-col wallet-ledger-col--date" />
									<col className="wallet-ledger-col wallet-ledger-col--kind" />
									<col className="wallet-ledger-col wallet-ledger-col--amount" />
									<col className="wallet-ledger-col wallet-ledger-col--method" />
								</colgroup>
								<thead>
									<tr>
										<th scope="col">Дата</th>
										<th scope="col">Вид</th>
										<th scope="col">Сумма</th>
										<th scope="col">Способ</th>
									</tr>
								</thead>
								<tbody>
									{wallet.ledger.length === 0 ? (
										<tr>
											<td colSpan={4} className="data-table__meta">
												Операций пока нет
											</td>
										</tr>
									) : (
										wallet.ledger.map(entry => {
											const created = entry.created_at.slice(0, 10);
											return (
												<tr key={entry.id}>
													<td data-label="Дата">
														<time dateTime={created}>{formatDateRu(created)}</time>
													</td>
													<td data-label="Вид">
														{walletLedgerEntryKindLabel(
															entry.entry_kind,
															entry.payment_record_kind
														)}
														{walletLedgerShowsEntitlementHint(
															entry.entry_kind,
															entry.payment_record_kind
														) ? (
															<span className="wallet-ledger-table__entitlement-hint">
																абонемент · не на баланс
															</span>
														) : null}
													</td>
													<td
														className={walletLedgerAmountClass(
															entry.entry_kind,
															entry.amount_cents
														)}
														data-label="Сумма"
													>
														{formatLedgerAmountSigned(entry.entry_kind, entry.amount_cents)}
													</td>
													<td data-label="Способ">{ledgerPaymentMethod(entry)}</td>
												</tr>
											);
										})
									)}
								</tbody>
							</table>
						</div>
						{wallet.ledger.length > 0 && showLedgerMore ? (
							<p className="wallet-ledger-more">
								<button
									type="button"
									className="btn btn--small"
									disabled={ledgerLoadingMore}
									onClick={loadMoreLedger}
								>
									{ledgerLoadingMore ? "Загрузка…" : "Показать ещё"}
								</button>
								<span className="data-table__meta">ещё {ledgerRemaining} операций в ledger</span>
							</p>
						) : null}
					</>
				) : null}
			</div>

			<PaymentRecordModal
				open={recordOpen && paymentRow !== null}
				row={paymentRow}
				submitting={recordSubmitting}
				bannerError={recordBanner}
				onClose={() => {
					setRecordOpen(false);
					setPaymentRow(null);
					setRecordBanner(null);
				}}
				onSubmit={handleRecordSubmit}
				onUnauthorized={onUnauthorized}
			/>
		</section>
	);
};

export default AthleteWalletSection;