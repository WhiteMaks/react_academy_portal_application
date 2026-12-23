import React, {FC, FormEvent, useEffect, useState} from "react";
import {Link} from "react-router-dom";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import {AthletePricingGroupOptionV1} from "../../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../../api/models/payments/GroupPricingV1Response";
import {billingProfileGroupOptions} from "../../util/billingProfileGroupOptions";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import {
	BILLING_PROFILE_FIELD_FOCUS_ORDER,
	BillingProfileFormField,
	BillingProfileFormFieldErrors,
	BillingProfileFormValues,
	EMPTY_BILLING_PROFILE_FORM,
	billingProfileResponseToForm,
	isBillingProfileFormDirty
} from "./billingProfileFormTypes";
import {validateBillingProfileForm} from "./billingProfileFormValidate";
import BillingProfileFields from "./BillingProfileFields";
import {billingModeSelectLabel, trainingAccessClass, trainingAccessLabel} from "../../util/paymentsDisplay";
import {useAthleteDetailAside} from "./AthleteDetailAsideContext";

export type AthleteBillingSectionProps = {
	athleteId: string;
	athleteName: string;
	onUnauthorized: () => void;
};

const AthleteBillingSection: FC<AthleteBillingSectionProps> = ({
	athleteId,
	athleteName,
	onUnauthorized
}) => {
	const {profile, familyContext, loading: asideLoading, error: asideError, reload, replaceProfile} =
		useAthleteDetailAside();

	const [form, setForm] = useState<BillingProfileFormValues>(EMPTY_BILLING_PROFILE_FORM);
	const [baseline, setBaseline] = useState<BillingProfileFormValues>(EMPTY_BILLING_PROFILE_FORM);
	const [clientErrors, setClientErrors] = useState<BillingProfileFormFieldErrors>({});
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const [bannerError, setBannerError] = useState<string | null>(null);
	const [pageSuccess, setPageSuccess] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [groupOptions, setGroupOptions] = useState<AthletePricingGroupOptionV1[]>([]);
	const [summaryMode, setSummaryMode] = useState("—");
	const [summaryGroup, setSummaryGroup] = useState("—");
	const [summaryAccess, setSummaryAccess] = useState("deny");
	const [groupPricing, setGroupPricing] = useState<GroupPricingV1Response | null>(null);

	const familyMemberCount = familyContext?.member_count ?? 0;
	const familyTariffActive = familyContext?.family_tariff_active ?? false;

	useEffect(() => {
		if (!profile) return;
		const values = billingProfileResponseToForm(profile);
		const groups = billingProfileGroupOptions(profile);
		setForm(values);
		setBaseline(values);
		setGroupOptions(groups);
		setSummaryMode(billingModeSelectLabel(profile.billing_mode));
		const groupName =
			groups.find(g => g.id === profile.pricing_group_id)?.name ??
			(profile.pricing_group_id ? String(profile.pricing_group_id) : "—");
		setSummaryGroup(groupName);
		setSummaryAccess(profile.training_access_when_in_debt);
	}, [profile]);

	useEffect(() => {
		if (!form.pricing_group_id) {
			setGroupPricing(null);
			return;
		}
		const groupId = form.pricing_group_id;
		let cancelled = false;
		const service = AcademyPortalService.getInstance();
		void (async () => {
			try {
				const pricing = await service.getGroupPricingV1(groupId);
				if (!cancelled) setGroupPricing(pricing);
			} catch {
				if (!cancelled) setGroupPricing(null);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [form.pricing_group_id]);

	const fieldError = (field: BillingProfileFormField): string | undefined => clientErrors[field];

	const onFieldChange = (field: BillingProfileFormField, value: string) => {
		setForm(prev => {
			const next = {...prev, [field]: value};
			if (
				field === "billing_mode" &&
				value !== "monthly" &&
				prev.tariff_override === "family"
			) {
				next.tariff_override = "inherit_group";
			}
			return next;
		});
		setClientErrors(prev => {
			const next = {...prev};
			delete next[field];
			return next;
		});
		setFormCheckBanner(null);
		setBannerError(null);
		setPageSuccess(null);
	};

	const focusFirstInvalidField = (errors: BillingProfileFormFieldErrors) => {
		const names = BILLING_PROFILE_FIELD_FOCUS_ORDER.filter(field => errors[field]);
		focusFirstFieldByName(document.getElementById("athleteBillingForm"), names);
	};

	const handleReset = () => {
		setForm(baseline);
		setClientErrors({});
		setFormCheckBanner(null);
		setBannerError(null);
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || asideLoading) return;
		if (
			form.tariff_override === "family" &&
			(familyMemberCount < 2 || form.billing_mode !== "monthly")
		) {
			setBannerError(
				familyMemberCount < 2
					? "Семейный тариф недоступен: добавьте двух и более связанных спортсменов."
					: "Семейный тариф доступен только при режиме «Месячный абонемент»."
			);
			return;
		}
		const result = validateBillingProfileForm(form);
		if (!result.ok) {
			setClientErrors(result.errors);
			setFormCheckBanner(FORM_CHECK_BANNER);
			focusFirstInvalidField(result.errors);
			return;
		}
		setClientErrors({});
		setFormCheckBanner(null);
		setBannerError(null);
		setSubmitting(true);
		const service = AcademyPortalService.getInstance();
		void service
			.patchAthleteBillingProfileV1(athleteId, result.body)
			.then(async patched => {
				replaceProfile(patched);
				const values = billingProfileResponseToForm(patched);
				const groups = billingProfileGroupOptions(patched);
				setForm(values);
				setBaseline(values);
				setGroupOptions(groups);
				setSummaryMode(billingModeSelectLabel(patched.billing_mode));
				const groupName =
					groups.find(g => g.id === patched.pricing_group_id)?.name ??
					(patched.pricing_group_id ? String(patched.pricing_group_id) : "—");
				setSummaryGroup(groupName);
				setSummaryAccess(patched.training_access_when_in_debt);
				setPageSuccess("Тариф сохранён.");
				await reload();
			})
			.catch(error => {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
				if (failure.kind === "request" && form.tariff_override === "family") {
					setBannerError(
						"Не удалось включить семейный тариф. Нужны двое и более связанных спортсменов и режим «Месячный абонемент»."
					);
					return;
				}
				if (failure.kind === "request") {
					setBannerError("Проверьте поля тарифа и попробуйте снова.");
					return;
				}
				setBannerError("Не удалось сохранить тариф. Проверьте сеть и попробуйте снова.");
			})
			.finally(() => setSubmitting(false));
	};

	const loadError = asideError;
	const loading = asideLoading && !profile;

	return (
		<section className="athletes-detail__billing-section" aria-labelledby="billing-section-title">
			<header className="athletes-detail__billing-head">
				<div>
					<h2 id="billing-section-title">Тариф и оплата</h2>
					<p className="athletes-detail__billing-sub">
						Режим, группа тарификации. Допуск при нуле посещений
					</p>
				</div>
				<Link className="btn btn--small" to="/payments">
					Перейти к платежам
				</Link>
			</header>

			{pageSuccess ? (
				<p className="academy-alert academy-alert--success" role="status">
					{pageSuccess}
				</p>
			) : null}

			<dl className="billing-profile__summary" aria-label="Текущий тариф (сводка)">
				<div>
					<dt>Режим</dt>
					<dd>{summaryMode}</dd>
				</div>
				<div>
					<dt>Группа тарификации</dt>
					<dd>{summaryGroup}</dd>
				</div>
				<div>
					<dt>Допуск при нуле</dt>
					<dd>
						<span className={`data-table__status ${trainingAccessClass(summaryAccess)}`}>
							{trainingAccessLabel(summaryAccess)}
						</span>
					</dd>
				</div>
			</dl>

			<div
				className={
					loading
						? "athletes-detail__billing-card athletes-detail__billing-card--loading"
						: "athletes-detail__billing-card"
				}
			>
				{loading ? (
					<div className="athletes-detail__loading" role="status" aria-live="polite">
						<div className="data-table__spinner" aria-hidden="true" />
						<p className="athletes-detail__loading-text">Загрузка тарифа…</p>
					</div>
				) : null}
				{loadError ? (
					<p className="academy-alert academy-alert--error" role="alert">
						{loadError}{" "}
						<button type="button" className="btn btn--small" onClick={() => void reload()}>
							Повторить
						</button>
					</p>
				) : null}
				{!loadError ? (
					<DesignForm
						id="athleteBillingForm"
						className="billing-profile__form athletes-detail__billing-form"
						onSubmit={handleSubmit}
						aria-busy={loading || submitting || undefined}
					>
						{formCheckBanner ? <FormCheckBanner message={formCheckBanner} /> : null}
						{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError} /> : null}
						<BillingProfileFields
							form={form}
							fieldError={fieldError}
							onFieldChange={onFieldChange}
							groupOptions={groupOptions}
							idPrefix="athlete"
							athleteName={athleteName}
							variant="detail"
							fieldsDisabled={submitting || loading}
							groupPricing={groupPricing}
							familyMemberCount={familyMemberCount}
							familyTariffActive={familyTariffActive}
						/>
						<footer className="athletes-detail__billing-actions">
							<button
								type="button"
								className="btn"
								disabled={submitting || loading}
								onClick={handleReset}
							>
								Отменить изменения
							</button>
							<button
								type="submit"
								className="btn btn--gold"
								disabled={submitting || loading || !isBillingProfileFormDirty(form, baseline)}
							>
								{submitting ? "Сохранение…" : "Сохранить тариф"}
							</button>
						</footer>
					</DesignForm>
				) : null}
			</div>
		</section>
	);
};

export default AthleteBillingSection;