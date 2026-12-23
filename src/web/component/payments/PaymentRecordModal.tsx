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
	monthlySessionsPreview,
	paymentRecordRoundingPreview,
	suggestedPaymentRecordCents
} from "../../util/paymentRecordSuggestedCents";
import {formatCentsRubles, parseRublesToCents} from "../../util/paymentsDisplay";
import AthleteFamilyContextV1Response from "../../../api/models/payments/AthleteFamilyContextV1Response";
import FamilyPaymentPreview from "./FamilyPaymentPreview";
import {familyPaymentPreviewView} from "../../util/familyPaymentPreviewDisplay";

export type PaymentRecordModalProps = {
	open: boolean;
	row: PaymentOverviewAthleteV1 | null;
	submitting: boolean;
	bannerError?: string | null;
	summaryVariant?: "overview" | "athleteDetail";
	onClose: () => void;
	onSubmit: (body: PostPaymentRecordV1Request) => void;
	onUnauthorized?: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function isExemptProfile(profile: AthleteBillingProfileV1Response | null): boolean {
	if (!profile) return false;
	return profile.is_exempt || profile.tariff_override === "exempt";
}

const PaymentRecordModal: FC<PaymentRecordModalProps> = ({
	open,
	row,
	submitting,
	bannerError,
	summaryVariant = "overview",
	onClose,
	onSubmit,
	onUnauthorized
}) => {
	const [kindUi, setKindUi] = useState<PaymentRecordKindUi>("monthly_1");
	const [monthsCount, setMonthsCount] = useState("1");
	const [sessionsCount, setSessionsCount] = useState("5");
	const [visitsDelta, setVisitsDelta] = useState("1");
	const [amountRubles, setAmountRubles] = useState("");
	const [amountReadOnly, setAmountReadOnly] = useState(true);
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
	const [familyContext, setFamilyContext] = useState<AthleteFamilyContextV1Response | null>(null);
	const [familyContextLoading, setFamilyContextLoading] = useState(false);

	const athleteName = row
		? formatPersonName(row.first_name, row.last_name, row.patronymic)
		: "";

	const isMonthlyKind = kindUi === "monthly_1" || kindUi === "monthly_n";
	const isSessionsPurchase = kindUi === "sessions_purchase";
	const isAdjustment = kindUi === "adjustment";
	const exempt = isExemptProfile(billingProfile);

	useEffect(() => {
		if (open && !wasOpenRef.current && row) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setKindUi("monthly_1");
			setMonthsCount("1");
			setSessionsCount("5");
			setVisitsDelta("1");
			setBillingProfile(null);
			setGroupPricing(null);
			setFamilyContext(null);
			setPricingLoading(true);
			setFamilyContextLoading(false);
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

	const effectiveMonths =
		kindUi === "monthly_n"
			? Math.max(2, Number(monthsCount) || 2)
			: Math.max(1, Number(monthsCount) || 1);

	const isFamilyTariffMonthly =
		billingProfile?.tariff_override === "family" &&
		billingProfile?.billing_mode === "monthly" &&
		isMonthlyKind;

	const loadFamilyPreview = useCallback(async () => {
		if (!row || !isFamilyTariffMonthly) {
			setFamilyContext(null);
			return;
		}
		setFamilyContextLoading(true);
		const service = AcademyPortalService.getInstance();
		try {
			const ctx = await service.getAthleteFamilyContextV1(String(row.athlete_id), {
				months: effectiveMonths
			});
			setFamilyContext(ctx);
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized?.();
				return;
			}
			setFamilyContext(null);
		} finally {
			setFamilyContextLoading(false);
		}
	}, [effectiveMonths, isFamilyTariffMonthly, onUnauthorized, row]);

	useEffect(() => {
		if (!open || !row || pricingLoading) return;
		void loadFamilyPreview();
	}, [loadFamilyPreview, open, pricingLoading, row]);

	const familyPreview = familyContext ? familyPaymentPreviewView(familyContext) : null;
	const familyPaymentBlocked =
		isFamilyTariffMonthly &&
		(familyContext?.member_count ?? 0) < 2;
	const familySubmitBlocked =
		isFamilyTariffMonthly &&
		(familyPaymentBlocked ||
			familyContextLoading ||
			!familyPreview ||
			familyPreview.totalCents <= 0);

	useEffect(() => {
		if (!open || !row || pricingLoading) return;
		if (isAdjustment) {
			setAmountRubles("0");
			setAmountReadOnly(true);
			return;
		}
		if (isFamilyTariffMonthly && familyPreview && familyPreview.totalCents > 0) {
			setAmountReadOnly(true);
			setAmountRubles(String(familyPreview.totalCents / 100));
			return;
		}
		const cents = suggestedPaymentRecordCents(
			row,
			billingProfile,
			groupPricing,
			kindUi,
			monthsCount,
			sessionsCount
		);
		const roundingPreview = paymentRecordRoundingPreview(billingProfile, groupPricing, kindUi);
		setAmountReadOnly(!isAdjustment && roundingPreview.visible);
		if (cents >= 0) setAmountRubles(String(cents / 100));
	}, [
		billingProfile,
		familyPreview,
		groupPricing,
		isAdjustment,
		isFamilyTariffMonthly,
		isSessionsPurchase,
		kindUi,
		monthsCount,
		open,
		pricingLoading,
		row,
		sessionsCount
	]);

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

	const syncKindUi = (next: PaymentRecordKindUi) => {
		setKindUi(next);
		if (next === "monthly_1") setMonthsCount("1");
		if (next === "monthly_n" && Number(monthsCount) < 2) setMonthsCount("2");
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || !row || familySubmitBlocked) return;
		const errors: Record<string, string> = {};
		const amountCents = parseRublesToCents(amountRubles);
		if (amountCents == null || amountCents < 0) errors.amount_rubles = "Укажите сумму";
		if (!isAdjustment && (amountCents == null || amountCents <= 0) && !exempt) {
			errors.amount_rubles = "Укажите сумму";
		}
		if (!isAdjustment && !method) {
			errors.method = "Выберите способ оплаты — поле обязательно";
		}
		const paidAtValidated = validateRuDateMask(paidAt);
		if (paidAtValidated.error || !paidAtValidated.iso) {
			errors.paid_at = paidAtValidated.error ?? "Укажите дату";
		}

		let kind: PostPaymentRecordV1Request["kind"] = "monthly";
		if (isSessionsPurchase) kind = "sessions_purchase";
		if (isAdjustment) kind = "adjustment";

		if (kind === "monthly" && kindUi === "monthly_n") {
			const mc = Number(monthsCount);
			if (!Number.isFinite(mc) || mc < 2 || mc > PAYMENT_MONTHS_MAX) {
				errors.months_count = `От 2 до ${PAYMENT_MONTHS_MAX}`;
			}
		}
		if (kind === "sessions_purchase") {
			const sc = Number(sessionsCount);
			if (!Number.isFinite(sc) || sc < 1 || sc > PAYMENT_SESSIONS_MAX) {
				errors.sessions_count = `От 1 до ${PAYMENT_SESSIONS_MAX}`;
			}
		}
		if (kind === "adjustment") {
			const delta = Number(visitsDelta);
			if (!Number.isFinite(delta) || delta === 0) {
				errors.visits_delta = "Укажите изменение (не 0)";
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
			amount_cents: amountCents ?? 0,
			paid_at: paidAtValidated.iso!,
			method: (isAdjustment ? "cash" : method) as PostPaymentRecordV1Request["method"],
			note: note.trim() ? note.trim() : undefined
		};
		if (kind === "monthly") {
			body.months_count = kindUi === "monthly_n" ? Number(monthsCount) : 1;
		} else if (kind === "sessions_purchase") {
			body.sessions_count = Number(sessionsCount);
		} else if (kind === "adjustment") {
			body.sessions_count = Number(visitsDelta);
		}
		onSubmit(body);
	};

	if (!open || !row) return null;

	const pricingHint =
		row.pricing_group_name && groupPricing
			? formatGroupPricingHint(row.pricing_group_name, groupPricing)
			: pricingLoading
				? "Загрузка цен группы…"
				: null;

	const sessionsPreview = monthlySessionsPreview(groupPricing, monthsCount);
	const roundingPreview = paymentRecordRoundingPreview(billingProfile, groupPricing, kindUi);
	const hideIndividualMonthlyUi = isFamilyTariffMonthly && !familyPaymentBlocked;
	const amountDescribedByIds: string[] = [];
	if (roundingPreview.visible && !hideIndividualMonthlyUi) {
		amountDescribedByIds.push("payment-rounding-breakdown");
	}
	if (exempt) {
		amountDescribedByIds.push("payment-exempt-hint");
	}
	const showAmountEditableHint = !amountReadOnly && !isAdjustment && !exempt;
	if (showAmountEditableHint) {
		amountDescribedByIds.push("payment-amount-editable-hint");
	}
	const amountDescribedBy =
		amountDescribedByIds.length > 0 ? amountDescribedByIds.join(" ") : undefined;
	const isAthleteDetailSummary = summaryVariant === "athleteDetail";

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
						Зафиксировать оплату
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
							aria-label="Контекст посещений"
						>
							<div className="payments-record-summary">
								<p>
									{isAthleteDetailSummary ? "Осталось занятий:" : "Осталось занятий (агрегат):"}{" "}
									<strong className="payments-record-summary__sessions">{row.sessions_remaining}</strong>
								</p>
								{isFamilyTariffMonthly && familyContext && !familyPaymentBlocked ? (
									<p className="billing-profile__hint billing-profile__family-sync">
										Тариф «Семейный» · <strong>{familyContext.member_count}</strong> участника · база
										и скидка по группе с макс. месячной ценой
									</p>
								) : pricingHint ? (
									<p className="billing-profile__hint">{pricingHint}</p>
								) : null}
							</div>
						</section>
						<section className="academy-modal__section" aria-labelledby="payment-athlete-block">
							<h3 className="academy-modal__section-title" id="payment-athlete-block">
								{isAthleteDetailSummary ? "Спортсмен (плательщик)" : "Спортсмен"}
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
										syncKindUi(event.target.value as PaymentRecordKindUi)
									}
								>
									<option value="monthly_1">Месячный абонемент (1 месяц)</option>
									<option value="monthly_n">Несколько месяцев подряд</option>
									<option value="sessions_purchase">Купить занятия</option>
									<option value="adjustment">Корректировка посещений</option>
								</select>
							</label>
							{isMonthlyKind && !hideIndividualMonthlyUi ? (
								<p
									className="academy-alert academy-alert--notice payments-record__monthly-hint"
									id="payment-monthly-hint"
									role="status"
								>
									За выбранный период начислится <strong id="payment-sessions-preview">{sessionsPreview.total}</strong>{" "}
									занятий (<span id="payment-sessions-formula">{sessionsPreview.formula}</span> из тарифа группы).
								</p>
							) : null}
							{isMonthlyKind ? (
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
										readOnly={kindUi === "monthly_1"}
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
							{isSessionsPurchase ? (
								<div className="payments-record__kind-panel academy-modal__form-grid">
									<TextField
										id="payment-sessions-count"
										label="Количество занятий"
										name="sessions_count"
										type="number"
										min={1}
										max={PAYMENT_SESSIONS_MAX}
										inputMode="numeric"
										value={sessionsCount}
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
							{isAdjustment ? (
								<div className="payments-record__kind-panel payments-record__adjustment-panel academy-modal__form-grid">
									<p className="billing-profile__hint">
										Измените остаток вручную: укажите, на сколько занятий больше или меньше (например
										−3 или +2). Запись сохранится в истории оплат.
									</p>
									<TextField
										id="payment-visits-delta"
										label="Изменение, занятий"
										name="visits_delta"
										type="number"
										step={1}
										inputMode="numeric"
										placeholder="−3 или +2"
										value={visitsDelta}
										showRequiredIndicator
										required
										disabled={submitting}
										invalid={Boolean(fieldErrors.visits_delta)}
										error={fieldErrors.visits_delta}
										describedBy="payment-visits-delta-hint"
										useDesignKit
										onChange={event => setVisitsDelta(event.target.value)}
									/>
									<p className="academy-field__hint" id="payment-visits-delta-hint">
										Положительное — добавить посещения, отрицательное — списать без явки
									</p>
								</div>
							) : null}
							{familyPreview ? <FamilyPaymentPreview preview={familyPreview}/> : null}
							{familyPaymentBlocked ? (
								<p className="academy-alert academy-alert--error" id="payment-family-blocked" role="alert">
									Семейная оплата недоступна: в связи меньше двух спортсменов. Добавьте связь или смените
									тариф.
								</p>
							) : null}
							<div
								className="billing-profile__due-preview payments-record__rounding-preview"
								id="payment-rounding-preview"
								role="status"
								hidden={!roundingPreview.visible || hideIndividualMonthlyUi ? true : undefined}
							>
								<p className="billing-profile__due-preview-title">
									{roundingPreview.titlePrefix}:{" "}
									<strong id="payment-rounding-due-label">
										{formatCentsRubles(roundingPreview.unitCents)}
									</strong>
								</p>
								{roundingPreview.visible ? (
									<p
										className="billing-profile__hint billing-profile__hint--rounding-breakdown"
										id="payment-rounding-breakdown"
									>
										{roundingPreview.breakdown}
									</p>
								) : null}
							</div>
							{exempt ? (
								<p
									className="academy-alert academy-alert--info payments-record__exempt-hint"
									id="payment-exempt-hint"
									role="status"
								>
									Тариф «бесплатно»: сумма 0 ₽, посещения не начисляются.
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
								readOnly={amountReadOnly}
								showRequiredIndicator
								required={!isAdjustment}
								describedBy={amountDescribedBy}
								disabled={submitting}
								invalid={Boolean(fieldErrors.amount_rubles)}
								error={fieldErrors.amount_rubles}
								useDesignKit
								onChange={event => setAmountRubles(event.target.value)}
							/>
							{showAmountEditableHint ? (
								<p className="academy-field__hint" id="payment-amount-editable-hint">
									При необходимости измените сумму вручную.
								</p>
							) : null}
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
						{!isAdjustment ? (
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
						) : (
							<section className="academy-modal__section" aria-labelledby="payment-note-block">
								<h3 className="academy-modal__section-title" id="payment-note-block">
									Примечание
								</h3>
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
						)}
					</div>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button
							type="submit"
							className="btn btn--gold"
							disabled={submitting || familySubmitBlocked}
						>
							Зафиксировать оплату
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default PaymentRecordModal;