import React, {ChangeEvent, FC, FormEvent, useCallback, useEffect, useRef, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import AthleteBillingProfileV1Response from "../../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../../api/models/payments/GroupPricingV1Response";
import PostPaymentRecordV1Request from "../../../api/models/payments/PostPaymentRecordV1Request";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import {PAYMENT_NOTE_MAX_LEN, PAYMENT_MONTHS_MAX, PAYMENT_SESSIONS_MAX, trimToMax} from "../../../api/constants/paymentFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import TextField from "../common/text_field/TextField";
import {
	formatPersonName,
	maskRuDateInput,
	todayRuDateMask,
	validateRuDateMask
} from "../../util/athleteDisplay";
import {
	PaymentRecordKindUi,
	formatGroupPricingHint,
	suggestedPaymentRecordCents
} from "../../util/paymentRecordSuggestedCents";
import {formatCentsRublesSigned, parseRublesToCents} from "../../util/paymentsDisplay";

export type PaymentRecordModalProps = {
	open: boolean;
	row: PaymentOverviewAthleteV1 | null;
	submitting: boolean;
	bannerError?: string | null;
	onClose: () => void;
	onSubmit: (body: PostPaymentRecordV1Request) => void;
	onUnauthorized?: () => void;
};

type KindUi = PaymentRecordKindUi;

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const PaymentRecordModal: FC<PaymentRecordModalProps> = ({
	open,
	row,
	submitting,
	bannerError,
	onClose,
	onSubmit,
	onUnauthorized
}) => {
	const [kindUi, setKindUi] = useState<KindUi>("monthly_1");
	const [monthsCount, setMonthsCount] = useState("1");
	const [sessionsCount, setSessionsCount] = useState("1");
	const [amountRubles, setAmountRubles] = useState("");
	const [paidAt, setPaidAt] = useState(todayRuDateMask());
	const [method, setMethod] = useState("");
	const [note, setNote] = useState("");
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);
	const [billingProfile, setBillingProfile] = useState<AthleteBillingProfileV1Response | null>(null);
	const [groupPricing, setGroupPricing] = useState<GroupPricingV1Response | null>(null);
	const [pricingLoading, setPricingLoading] = useState(false);

	const athleteName = row
		? formatPersonName(row.first_name, row.last_name, row.patronymic)
		: "";

	const isMonthlyKind = kindUi === "monthly_1" || kindUi === "monthly_n";
	const isSessionKind = kindUi === "session_1" || kindUi === "session_n";
	const isFreeTopUp = kindUi === "balance_top_up";

	useEffect(() => {
		if (open && !wasOpenRef.current && row) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setKindUi("monthly_1");
			setMonthsCount("1");
			setSessionsCount("1");
			setBillingProfile(null);
			setGroupPricing(null);
			setPricingLoading(true);
			setAmountRubles("");
			setPaidAt(todayRuDateMask());
			setMethod("");
			setNote("");
			setFormCheckBanner(null);
			setFieldErrors({});
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, row]);

	const loadPricingContext = useCallback(async () => {
		if (!row) return;
		setPricingLoading(true);
		const service = AcademyPortalService.getInstance();
		try {
			const profile = await service.getAthleteBillingProfileV1(String(row.athlete_id));
			setBillingProfile(profile);
			const groupId = profile.pricing_group_id ?? row.pricing_group_id;
			if (groupId) {
				const pricing = await service.getGroupPricingV1(String(groupId));
				setGroupPricing(pricing);
			} else {
				setGroupPricing(null);
			}
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized?.();
				return;
			}
			setBillingProfile(null);
			setGroupPricing(null);
		} finally {
			setPricingLoading(false);
		}
	}, [onUnauthorized, row]);

	useEffect(() => {
		if (!open || !row) return;
		void loadPricingContext();
	}, [loadPricingContext, open, row]);

	useEffect(() => {
		if (!open || !row || pricingLoading) return;
		const cents = suggestedPaymentRecordCents(
			row,
			billingProfile,
			groupPricing,
			kindUi,
			monthsCount,
			sessionsCount
		);
		if (cents > 0) setAmountRubles(String(cents / 100));
	}, [billingProfile, groupPricing, kindUi, monthsCount, open, pricingLoading, row, sessionsCount]);

	useEffect(() => {
		if (open) return;
		const el = returnFocusRef.current;
		if (el && typeof el.focus === "function") el.focus();
	}, [open]);

	useEffect(() => {
		if (!open) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !submitting) {
				event.preventDefault();
				onClose();
			}
			if (event.key === "Tab" && dialogRef.current) {
				const nodes = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
				if (nodes.length === 0) return;
				const first = nodes[0];
				const last = nodes[nodes.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open, onClose, submitting]);

	const syncKindUi = (next: KindUi) => {
		setKindUi(next);
		if (next === "monthly_1") setMonthsCount("1");
		if (next === "monthly_n" && Number(monthsCount) < 2) setMonthsCount("2");
		if (next === "session_1") setSessionsCount("1");
		if (next === "session_n" && Number(sessionsCount) < 2) setSessionsCount("2");
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || !row) return;
		const errors: Record<string, string> = {};
		if (!method) errors.method = "Выберите способ оплаты — поле обязательно";
		const amountCents = parseRublesToCents(amountRubles);
		if (amountCents == null || amountCents <= 0) errors.amount_rubles = "Укажите сумму";
		const paidAtValidated = validateRuDateMask(paidAt);
		if (paidAtValidated.error || !paidAtValidated.iso) {
			errors.paid_at = paidAtValidated.error ?? "Укажите дату";
		}
		const isMonthly = isMonthlyKind;
		const kind: PostPaymentRecordV1Request["kind"] = isMonthly ? "monthly" : "balance_top_up";
		if (kindUi === "monthly_n") {
			const mc = Number(monthsCount);
			if (!Number.isFinite(mc) || mc < 2 || mc > PAYMENT_MONTHS_MAX) {
				errors.months_count = `От 2 до ${PAYMENT_MONTHS_MAX}`;
			}
		}
		if (kindUi === "session_n") {
			const sc = Number(sessionsCount);
			if (!Number.isFinite(sc) || sc < 2 || sc > PAYMENT_SESSIONS_MAX) {
				errors.sessions_count = `От 2 до ${PAYMENT_SESSIONS_MAX}`;
			}
		}
		if (Object.keys(errors).length > 0) {
			setFieldErrors(errors);
			setFormCheckBanner(errors.method ? "Укажите способ оплаты" : FORM_CHECK_BANNER);
			focusFirstFieldByName(dialogRef.current, Object.keys(errors));
			return;
		}
		setFieldErrors({});
		setFormCheckBanner(null);
		const body: PostPaymentRecordV1Request = {
			athlete_id: row.athlete_id,
			kind,
			amount_cents: amountCents!,
			paid_at: paidAtValidated.iso!,
			method: method as PostPaymentRecordV1Request["method"],
			note: note.trim() ? note.trim() : undefined
		};
		if (kind === "monthly") {
			body.months_count = kindUi === "monthly_n" ? Number(monthsCount) : 1;
		} else if (isSessionKind) {
			body.sessions_count = kindUi === "session_n" ? Number(sessionsCount) : 1;
		}
		onSubmit(body);
	};

	if (!open || !row) return null;

	const balanceClass =
		row.balance_cents < 0
			? "payments-record-summary__balance payments-record-summary__balance--negative"
			: "payments-record-summary__balance";

	const pricingHint =
		row.pricing_group_name && groupPricing
			? formatGroupPricingHint(row.pricing_group_name, groupPricing)
			: pricingLoading
				? "Загрузка цен группы…"
				: null;

	const showMonths = isMonthlyKind;
	const showSessions = isSessionKind;
	const monthsReadOnly = kindUi === "monthly_1";
	const sessionsReadOnly = kindUi === "session_1";

	return (
		<div
			className="academy-modal-backdrop academy-modal-backdrop--open"
			role="presentation"
			onMouseDown={event => {
				if (event.target === event.currentTarget && !submitting) onClose();
			}}
		>
			<div
				className="academy-modal"
				role="dialog"
				aria-modal="true"
				aria-labelledby="payment-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="payment-modal-title" tabIndex={-1} ref={titleRef}>
						Принять оплату
					</h2>
					<button
						type="button"
						className="academy-modal__close"
						aria-label="Закрыть"
						disabled={submitting}
						onClick={onClose}
					>
						×
					</button>
				</header>
				<DesignForm id="paymentRecordForm" onSubmit={handleSubmit}>
					{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
					{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError}/> : null}
					<div className="academy-modal__sections">
						<section
							className="academy-modal__section academy-modal__section--grouped"
							aria-label="Контекст кошелька"
						>
							<div className="payments-record-summary">
								<p>
									Текущий баланс:{" "}
									<strong className={balanceClass}>{formatCentsRublesSigned(row.balance_cents)}</strong>
								</p>
								{pricingHint ? <p className="billing-profile__hint">{pricingHint}</p> : null}
							</div>
						</section>
						<section className="academy-modal__section" aria-labelledby="payment-athlete-block">
							<h3 className="academy-modal__section-title" id="payment-athlete-block">
								Спортсмен
							</h3>
							<TextField
								id="payment-athlete-name"
								label="ФИО"
								name="athlete_display"
								value={athleteName}
								readOnly
								useDesignKit
								onChange={() => undefined}
							/>
						</section>
						<section className="academy-modal__section" aria-labelledby="payment-kind-block">
							<h3 className="academy-modal__section-title" id="payment-kind-block">
								Вид оплаты
							</h3>
							<label className="academy-field academy-field--full" htmlFor="payment-kind-ui">
								<span className="academy-field__label academy-field__label--required">Тип платежа</span>
								<select
									className="academy-field__control"
									id="payment-kind-ui"
									value={kindUi}
									disabled={submitting}
									onChange={(event: ChangeEvent<HTMLSelectElement>) =>
										syncKindUi(event.target.value as KindUi)
									}
								>
									<option value="monthly_1">Месячный абонемент (1 месяц)</option>
									<option value="monthly_n">Несколько месяцев подряд</option>
									<option value="session_1">Разовое занятие (1 занятие)</option>
									<option value="session_n">Несколько разовых занятий</option>
									<option value="balance_top_up">Пополнение баланса</option>
								</select>
							</label>
							{isMonthlyKind ? (
								<p
									className="academy-alert academy-alert--notice payments-record__b3-hint"
									id="payment-b3-hint"
									role="status"
								>
									Оплата месяца оформляет <strong>абонемент</strong>. Сумма{" "}
									<strong>не зачисляется</strong> на баланс кошелька.
								</p>
							) : null}
							{showMonths ? (
								<div className="payments-record__kind-panel academy-modal__form-grid">
									<TextField
										id="payment-months-count"
										label="Количество месяцев"
										name="months_count"
										type="number"
										min={kindUi === "monthly_n" ? 2 : 1}
										max={PAYMENT_MONTHS_MAX}
										inputMode="numeric"
										value={monthsCount}
										readOnly={monthsReadOnly}
										showRequiredIndicator
										required
										disabled={submitting}
										invalid={Boolean(fieldErrors.months_count)}
										error={fieldErrors.months_count}
										useDesignKit
										onChange={event => setMonthsCount(event.target.value)}
									/>
								</div>
							) : null}
							{showSessions ? (
								<div className="payments-record__kind-panel academy-modal__form-grid">
									<TextField
										id="payment-sessions-count"
										label="Количество занятий"
										name="sessions_count"
										type="number"
										min={kindUi === "session_n" ? 2 : 1}
										max={PAYMENT_SESSIONS_MAX}
										inputMode="numeric"
										value={sessionsCount}
										readOnly={sessionsReadOnly}
										showRequiredIndicator
										required
										disabled={submitting}
										invalid={Boolean(fieldErrors.sessions_count)}
										error={fieldErrors.sessions_count}
										useDesignKit
										onChange={event => setSessionsCount(event.target.value)}
									/>
								</div>
							) : null}
							{isSessionKind ? (
								<p
									className="academy-alert academy-alert--info payments-record__session-hint"
									id="payment-session-hint"
									role="status"
								>
									Оплата разовых занятий: сумма <strong>зачисляется</strong> на баланс для списания
									на явке. Абонемент не создаётся. Сумма должна совпадать с тарифом (N × разовое).
								</p>
							) : null}
							{isFreeTopUp ? (
								<p
									className="academy-alert academy-alert--info payments-record__topup-hint"
									id="payment-topup-hint"
									role="status"
								>
									Произвольная сумма на баланс (например, закрыть долг). Абонемент не создаётся;
									тариф по количеству занятий здесь <strong>не</strong> проверяется.
								</p>
							) : null}
							<TextField
								id="payment-amount-rubles"
								label="Сумма, ₽"
								name="amount_rubles"
								type="number"
								min={0}
								step="0.01"
								inputMode="decimal"
								value={amountRubles}
								showRequiredIndicator
								required
								describedBy="payment-amount-hint"
								disabled={submitting}
								invalid={Boolean(fieldErrors.amount_rubles)}
								error={fieldErrors.amount_rubles}
								useDesignKit
								onChange={event => setAmountRubles(event.target.value)}
							/>
							<p className="academy-field__hint" id="payment-amount-hint">
								Фактически полученная сумма в рублях; в API передаётся amount_cents.
							</p>
							<TextField
								id="payment-paid-at"
								label="Дата оплаты"
								name="paid_at"
								inputMode="numeric"
								placeholder="дд.мм.гггг"
								autoComplete="off"
								value={paidAt}
								showRequiredIndicator
								required
								disabled={submitting}
								invalid={Boolean(fieldErrors.paid_at)}
								error={fieldErrors.paid_at}
								useDesignKit
								onChange={event => setPaidAt(maskRuDateInput(event.target.value))}
							/>
						</section>
						<section className="academy-modal__section" aria-labelledby="payment-method-block">
							<h3 className="academy-modal__section-title" id="payment-method-block">
								Способ оплаты
							</h3>
							<label className="academy-field academy-field--full" htmlFor="payment-method">
								<span className="academy-field__label academy-field__label--required">Способ</span>
								<select
									className="academy-field__control"
									id="payment-method"
									name="method"
									value={method}
									required
									disabled={submitting}
									aria-invalid={Boolean(fieldErrors.method)}
									aria-describedby={fieldErrors.method ? "payment-method-error" : undefined}
									onChange={(event: ChangeEvent<HTMLSelectElement>) => {
										setMethod(event.target.value);
										setFieldErrors(prev => {
											const next = {...prev};
											delete next.method;
											return next;
										});
									}}
								>
									<option value="" disabled>
										Выберите способ
									</option>
									<option value="cash">Наличные</option>
									<option value="card">Карта</option>
									<option value="transfer">Перевод</option>
								</select>
								{fieldErrors.method ? (
									<p className="academy-field__error" id="payment-method-error" role="alert">
										{fieldErrors.method}
									</p>
								) : null}
							</label>
							<TextField
								id="payment-note"
								label="Комментарий"
								name="note"
								maxLength={PAYMENT_NOTE_MAX_LEN}
								placeholder="Необязательно"
								value={note}
								disabled={submitting}
								useDesignKit
								onChange={event =>
									setNote(trimToMax(event.target.value, PAYMENT_NOTE_MAX_LEN))
								}
							/>
						</section>
					</div>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button type="submit" className="btn btn--gold" disabled={submitting}>
							Зафиксировать оплату
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default PaymentRecordModal;