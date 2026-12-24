import React, {FC, FormEvent, useCallback, useEffect, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import {GROUP_PRICING_SESSIONS_PER_MONTH_MAX} from "../../../api/constants/paymentFieldLimits";
import PutGroupPricingV1Request from "../../../api/models/payments/PutGroupPricingV1Request";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import TextField from "../common/text_field/TextField";
import {centsToRublesString} from "./billingProfileFormUtils";
import {parseRublesToCents} from "../../util/paymentsDisplay";
import {formatDateRu, maskRuDateInput, validateRuDateMask} from "../../util/athleteDisplay";

export type GroupPricingSectionProps = {
	groupId: string;
	onUnauthorized: () => void;
};

type PricingForm = {
	monthly_amount_rubles: string;
	session_amount_rubles: string;
	sessions_per_month: string;
	family_discount_rubles: string;
	effective_from: string;
};

const EMPTY: PricingForm = {
	monthly_amount_rubles: "",
	session_amount_rubles: "",
	sessions_per_month: "12",
	family_discount_rubles: "",
	effective_from: ""
};

const GroupPricingSection: FC<GroupPricingSectionProps> = ({groupId, onUnauthorized}) => {
	const [form, setForm] = useState<PricingForm>(EMPTY);
	const [baseline, setBaseline] = useState<PricingForm>(EMPTY);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const [bannerError, setBannerError] = useState<string | null>(null);
	const [pageSuccess, setPageSuccess] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof PricingForm, string>>>({});

	const loadPricing = useCallback(async () => {
		setLoading(true);
		setBannerError(null);
		const service = AcademyPortalService.getInstance();
		try {
			const pricing = await service.getGroupPricingV1(groupId);
			const values: PricingForm = {
				monthly_amount_rubles: centsToRublesString(pricing.monthly_default_cents),
				session_amount_rubles: centsToRublesString(pricing.session_default_cents),
				sessions_per_month: String(pricing.sessions_per_month),
				family_discount_rubles: centsToRublesString(pricing.family_discount_cents),
				effective_from: pricing.effective_from ? formatDateRu(pricing.effective_from) : ""
			};
			setForm(values);
			setBaseline(values);
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			if (failure.kind === "notFound") {
				setForm(EMPTY);
				setBaseline(EMPTY);
			} else {
				setBannerError("Не удалось загрузить цены группы. Проверьте соединение и попробуйте снова.");
			}
		} finally {
			setLoading(false);
		}
	}, [groupId, onUnauthorized]);

	useEffect(() => {
		void loadPricing();
	}, [loadPricing]);

	const onChange = (field: keyof PricingForm, value: string) => {
		setForm(prev => {
			const next = {...prev, [field]: value};
			if (field === "effective_from") {
				next.effective_from = maskRuDateInput(value);
			}
			return next;
		});
		setFieldErrors(prev => {
			const next = {...prev};
			delete next[field];
			return next;
		});
		setFormCheckBanner(null);
		setBannerError(null);
		setPageSuccess(null);
	};

	const isDirty = (Object.keys(form) as (keyof PricingForm)[]).some(key => form[key] !== baseline[key]);

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || loading) return;
		const errors: Partial<Record<keyof PricingForm, string>> = {};
		const monthly = parseRublesToCents(form.monthly_amount_rubles);
		const session = parseRublesToCents(form.session_amount_rubles);
		const familyDiscount = parseRublesToCents(form.family_discount_rubles);
		if (monthly == null) errors.monthly_amount_rubles = "Укажите сумму";
		if (session == null) errors.session_amount_rubles = "Укажите сумму";
		if (familyDiscount == null) errors.family_discount_rubles = "Укажите сумму";
		const sessionsPerMonth = Number(form.sessions_per_month);
		if (
			!Number.isFinite(sessionsPerMonth) ||
			sessionsPerMonth < 1 ||
			sessionsPerMonth > GROUP_PRICING_SESSIONS_PER_MONTH_MAX
		) {
			errors.sessions_per_month = `От 1 до ${GROUP_PRICING_SESSIONS_PER_MONTH_MAX}`;
		}
		let effectiveFromIso: string | undefined;
		if (form.effective_from.trim()) {
			const effective = validateRuDateMask(form.effective_from);
			if (effective.error) {
				errors.effective_from = effective.error;
			} else if (effective.iso) {
				effectiveFromIso = effective.iso;
			}
		}
		if (Object.keys(errors).length > 0) {
			setFieldErrors(errors);
			setFormCheckBanner(FORM_CHECK_BANNER);
			focusFirstFieldByName(document.getElementById("groupPricingForm"), Object.keys(errors));
			return;
		}
		const body: PutGroupPricingV1Request = {
			monthly_default_cents: monthly!,
			session_default_cents: session!,
			sessions_per_month: Math.floor(sessionsPerMonth),
			family_discount_cents: familyDiscount!,
			effective_from: effectiveFromIso
		};
		setSubmitting(true);
		setFormCheckBanner(null);
		const service = AcademyPortalService.getInstance();
		void service
			.putGroupPricingV1(groupId, body)
			.then(pricing => {
				const values: PricingForm = {
					monthly_amount_rubles: centsToRublesString(pricing.monthly_default_cents),
					session_amount_rubles: centsToRublesString(pricing.session_default_cents),
					sessions_per_month: String(pricing.sessions_per_month),
					family_discount_rubles: centsToRublesString(pricing.family_discount_cents),
					effective_from: pricing.effective_from ? formatDateRu(pricing.effective_from) : ""
				};
				setForm(values);
				setBaseline(values);
				setPageSuccess("Цены сохранены.");
			})
			.catch(error => {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
				setBannerError("Не удалось сохранить цены. Проверьте сеть и попробуйте снова.");
			})
			.finally(() => setSubmitting(false));
	};

	return (
		<section
			className="groups-detail__section groups-detail__pricing-section"
			id="group-pricing-section"
			aria-labelledby="group-pricing-title"
		>
			<div className="groups-detail__section-head">
				<div>
					<h2 id="group-pricing-title">Базовые цены</h2>
					<p className="groups-detail__section-sub">
						Для спортсменов с тарифом «как у группы», если <strong>группа тарификации</strong> — эта.
						Индивидуальные скидки и бесплатно — в карточке спортсмена и на «Платежах».
					</p>
				</div>
			</div>
			{pageSuccess ? (
				<p className="academy-alert academy-alert--success groups-detail__page-message" role="status">
					{pageSuccess}
				</p>
			) : null}
			<div className="groups-detail__card groups-detail__pricing-card">
				{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
				{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError}/> : null}
				<DesignForm
					id="groupPricingForm"
					className="groups-detail__pricing-form"
					onSubmit={handleSubmit}
					aria-busy={loading || undefined}
				>
					<div className="group-pricing__grid">
						<TextField
							id="group-pricing-monthly"
							label="Месячный абонемент, ₽"
							name="monthly_amount_rubles"
							type="number"
							min={0}
							step="0.01"
							inputMode="decimal"
							value={form.monthly_amount_rubles}
							showRequiredIndicator
							required
							disabled={submitting || loading}
							invalid={Boolean(fieldErrors.monthly_amount_rubles)}
							error={fieldErrors.monthly_amount_rubles}
							useDesignKit
							onChange={event => onChange("monthly_amount_rubles", event.target.value)}
						/>
						<TextField
							id="group-pricing-session"
							label="Разовое занятие, ₽"
							name="session_amount_rubles"
							type="number"
							min={0}
							step="0.01"
							inputMode="decimal"
							value={form.session_amount_rubles}
							showRequiredIndicator
							required
							disabled={submitting || loading}
							invalid={Boolean(fieldErrors.session_amount_rubles)}
							error={fieldErrors.session_amount_rubles}
							useDesignKit
							onChange={event => onChange("session_amount_rubles", event.target.value)}
						/>
						<TextField
							id="group-pricing-sessions-per-month"
							label="Занятий в месячном абонементе"
							name="sessions_per_month"
							type="number"
							min={1}
							max={GROUP_PRICING_SESSIONS_PER_MONTH_MAX}
							step={1}
							inputMode="numeric"
							value={form.sessions_per_month}
							showRequiredIndicator
							required
							disabled={submitting || loading}
							invalid={Boolean(fieldErrors.sessions_per_month)}
							error={fieldErrors.sessions_per_month}
							describedBy="group-pricing-sessions-per-month-hint"
							useDesignKit
							onChange={event => onChange("sessions_per_month", event.target.value)}
						/>
						<p className="academy-field__hint" id="group-pricing-sessions-per-month-hint">
							Используется при оплате monthly и при миграции активных абонементов
						</p>
						<TextField
							id="group-pricing-family-discount"
							label="Скидка для тарифа семья, ₽"
							name="family_discount_rubles"
							type="number"
							min={0}
							step="0.01"
							inputMode="decimal"
							value={form.family_discount_rubles}
							showRequiredIndicator
							required
							disabled={submitting || loading}
							invalid={Boolean(fieldErrors.family_discount_rubles)}
							error={fieldErrors.family_discount_rubles}
							useDesignKit
							onChange={event => onChange("family_discount_rubles", event.target.value)}
						/>
						<TextField
							id="group-pricing-effective"
							label="Действуют с"
							name="effective_from"
							inputMode="numeric"
							placeholder="дд.мм.гггг"
							autoComplete="off"
							value={form.effective_from}
							disabled={submitting || loading}
							invalid={Boolean(fieldErrors.effective_from)}
							error={fieldErrors.effective_from}
							useDesignKit
							onChange={event => onChange("effective_from", event.target.value)}
						/>
					</div>
					<footer className="groups-detail__pricing-actions">
						<button type="submit" className="btn btn--gold" disabled={submitting || loading || !isDirty}>
							Сохранить цены
						</button>
					</footer>
				</DesignForm>
			</div>
		</section>
	);
};

export default GroupPricingSection;