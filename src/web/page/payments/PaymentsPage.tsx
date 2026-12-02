import React, {FC, useCallback, useEffect, useState} from "react";
import PostPaymentRecordV1Request from "../../../api/models/payments/PostPaymentRecordV1Request";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import {PAYMENTS_SEARCH_Q_MAX_LEN, trimToMax} from "../../../api/constants/paymentFieldLimits";
import {toApiFailure} from "../../../api/ApiError";
import {fetchPaymentsOverview, postPaymentRecord} from "../../../data/state/payments/PaymentReducer";
import {useGlobalDispatch, useGlobalSelector} from "../../../data/state/store";
import {logoutUser} from "../../../data/state/user/UserTokenReducer";
import {useShellChrome} from "../../component/app_shell/ShellChromeContext";
import PaymentRecordModal from "../../component/payments/PaymentRecordModal";
import PaymentsOverviewSection from "../../component/payments/PaymentsOverviewSection";
import TariffProfileModal from "../../component/payments/TariffProfileModal";

const SEARCH_DEBOUNCE_MS = 300;
const LOAD_ERROR =
	"Не удалось загрузить сводку платежей. Проверьте соединение и попробуйте снова.";
const RECORD_SAVE_ERROR = "Не удалось зафиксировать оплату. Проверьте поля и попробуйте снова.";

const PaymentsPage: FC = () => {
	const dispatch = useGlobalDispatch();
	const {setMobileTitleOverride, setCrumbTrail} = useShellChrome();
	const {
		negativeBalance,
		subscriptionExpiring,
		noCoverage,
		overviewLoading,
		overviewErrorKind,
		recordLoading
	} = useGlobalSelector(state => state.paymentReducer);

	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [billingMode, setBillingMode] = useState("");
	const [includeInactive, setIncludeInactive] = useState(false);
	const [paymentRow, setPaymentRow] = useState<PaymentOverviewAthleteV1 | null>(null);
	const [tariffRow, setTariffRow] = useState<PaymentOverviewAthleteV1 | null>(null);
	const [recordBanner, setRecordBanner] = useState<string | null>(null);

	useEffect(() => {
		setMobileTitleOverride("Платежи");
		setCrumbTrail([{label: "Платежи"}]);
		return () => {
			setMobileTitleOverride(null);
			setCrumbTrail(null);
		};
	}, [setCrumbTrail, setMobileTitleOverride]);

	useEffect(() => {
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [searchInput]);

	const loadOverview = useCallback(() => {
		void dispatch(
			fetchPaymentsOverview({
				q: debouncedQ,
				billing_mode: billingMode || undefined,
				include_inactive: includeInactive
			})
		);
	}, [billingMode, debouncedQ, dispatch, includeInactive]);

	useEffect(() => {
		loadOverview();
	}, [loadOverview]);

	useEffect(() => {
		if (overviewErrorKind === "unauthorized") {
			void dispatch(logoutUser());
		}
	}, [dispatch, overviewErrorKind]);

	const handleRecordSubmit = (body: PostPaymentRecordV1Request) => {
		setRecordBanner(null);
		void dispatch(postPaymentRecord(body))
			.unwrap()
			.then(() => {
				setPaymentRow(null);
				loadOverview();
			})
			.catch(error => {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					void dispatch(logoutUser());
					return;
				}
				if (failure.kind === "request") {
					setRecordBanner("Укажите способ оплаты");
				} else {
					setRecordBanner(RECORD_SAVE_ERROR);
				}
			});
	};

	return (
		<div id="payments-root">
			<header className="page-head">
				<div>
					<p className="page-head__eyebrow">Финансы</p>
					<h1>Платежи</h1>
					<p className="page-head__sub">
						Кошелёк и абонементы: минус на балансе, истекающие абонементы, спортсмены без покрытия. Базовые
						цены — от <strong>группы тарификации</strong>; индивидуальные настройки — в действии «Тариф».
					</p>
				</div>
			</header>

			<div className="payments-toolbar data-table-toolbar" role="search">
				<label className="academy-field academy-field--search">
					<span className="academy-field__label">Поиск</span>
					<input
						className="academy-field__control academy-field__control--toolbar"
						type="search"
						name="q"
						maxLength={PAYMENTS_SEARCH_Q_MAX_LEN}
						placeholder="ФИО спортсмена…"
						aria-label="Поиск по ФИО спортсмена"
						value={searchInput}
						onChange={event =>
							setSearchInput(trimToMax(event.target.value, PAYMENTS_SEARCH_Q_MAX_LEN))
						}
					/>
				</label>
				<label className="academy-field academy-field--mode">
					<span className="academy-field__label">Режим оплаты</span>
					<select
						className="academy-field__control academy-field__control--toolbar"
						name="billing_mode"
						aria-label="Фильтр по режиму оплаты"
						value={billingMode}
						onChange={event => setBillingMode(event.target.value)}
					>
						<option value="">Все режимы</option>
						<option value="monthly">Месячный абонемент</option>
						<option value="single_session">Разовое занятие</option>
					</select>
				</label>
				<label className="academy-field academy-field--inactive">
					<span className="academy-field__label">Отображение</span>
					<span className="payments-toolbar__inactive-box">
						<input
							type="checkbox"
							name="include_inactive"
							value="1"
							id="payments-include-inactive"
							checked={includeInactive}
							onChange={event => setIncludeInactive(event.target.checked)}
						/>
						<span>Показать неактивных</span>
					</span>
				</label>
			</div>

			{overviewErrorKind && overviewErrorKind !== "unauthorized" ? (
				<p className="academy-alert academy-alert--error payments-page-message" role="alert">
					{LOAD_ERROR}{" "}
					<button type="button" className="btn btn--small" onClick={loadOverview}>
						Повторить
					</button>
				</p>
			) : null}

			<div
				className="payments-segments"
				aria-busy={overviewLoading || undefined}
				aria-label={overviewLoading ? "Загрузка overview платежей" : undefined}
			>
				{overviewLoading ? (
					<section className="payments-segment payments-segment--negative" aria-labelledby="payments-loading-title">
						<header className="payments-segment__head">
							<h2 className="payments-segment__title" id="payments-loading-title">
								Минус на балансе
							</h2>
						</header>
						<div className="data-table-wrap data-table-wrap--loading data-table-wrap--stacked payments-overview-table-wrap">
							<div className="data-table__loading" role="status" aria-live="polite">
								<p className="data-table__loading-text">Загрузка списка…</p>
							</div>
							<table className="data-table payments-overview-table">
								<thead>
									<tr>
										<th scope="col">Спортсмен</th>
										<th scope="col">Баланс</th>
									</tr>
								</thead>
								<tbody>
									<tr className="data-table__skeleton">
										<td colSpan={2}>
											<span
												className="data-table__skeleton-bar data-table__skeleton-bar--short"
												aria-hidden="true"
											/>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
					</section>
				) : (
					<PaymentsOverviewSection
						negativeBalance={negativeBalance}
						subscriptionExpiring={subscriptionExpiring}
						noCoverage={noCoverage}
						onAcceptPayment={setPaymentRow}
						onTariff={setTariffRow}
					/>
				)}
			</div>

			<PaymentRecordModal
				open={paymentRow !== null}
				row={paymentRow}
				submitting={recordLoading}
				bannerError={recordBanner}
				onClose={() => {
					setPaymentRow(null);
					setRecordBanner(null);
				}}
				onSubmit={handleRecordSubmit}
				onUnauthorized={() => void dispatch(logoutUser())}
			/>

			<TariffProfileModal
				open={tariffRow !== null}
				row={tariffRow}
				onClose={() => setTariffRow(null)}
				onSaved={loadOverview}
				onUnauthorized={() => void dispatch(logoutUser())}
			/>
		</div>
	);
};

export default PaymentsPage;