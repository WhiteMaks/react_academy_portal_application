import React, {FC, FormEvent, useCallback, useEffect, useRef, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import {AthletePricingGroupOptionV1} from "../../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../../api/models/payments/GroupPricingV1Response";
import PaymentOverviewAthleteV1 from "../../../api/models/payments/PaymentOverviewAthleteV1";
import {billingProfileGroupOptions} from "../../util/billingProfileGroupOptions";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import {formatPersonName} from "../../util/athleteDisplay";
import BillingProfileFields from "./BillingProfileFields";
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

export type TariffProfileModalProps = {
	open: boolean;
	row: PaymentOverviewAthleteV1 | null;
	onClose: () => void;
	onSaved: () => void;
	onUnauthorized: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const TariffProfileModal: FC<TariffProfileModalProps> = ({
	open,
	row,
	onClose,
	onSaved,
	onUnauthorized
}) => {
	const [form, setForm] = useState<BillingProfileFormValues>(EMPTY_BILLING_PROFILE_FORM);
	const [baseline, setBaseline] = useState<BillingProfileFormValues>(EMPTY_BILLING_PROFILE_FORM);
	const [clientErrors, setClientErrors] = useState<BillingProfileFormFieldErrors>({});
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const [bannerError, setBannerError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [groupOptions, setGroupOptions] = useState<AthletePricingGroupOptionV1[]>([]);
	const [groupPricing, setGroupPricing] = useState<GroupPricingV1Response | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);

	const athleteName = row
		? formatPersonName(row.first_name, row.last_name, row.patronymic)
		: "";

	const loadProfile = useCallback(async () => {
		if (!row) return;
		setLoading(true);
		setBannerError(null);
		const service = AcademyPortalService.getInstance();
		try {
			const profile = await service.getAthleteBillingProfileV1(String(row.athlete_id));
			const values = billingProfileResponseToForm(profile);
			if (!values.pricing_group_id && row.pricing_group_id) {
				values.pricing_group_id = String(row.pricing_group_id);
			}
			setForm(values);
			setBaseline(values);
			setGroupOptions(billingProfileGroupOptions(profile));
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setBannerError("Не удалось загрузить тариф. Проверьте соединение и попробуйте снова.");
		} finally {
			setLoading(false);
		}
	}, [onUnauthorized, row]);

	useEffect(() => {
		if (open && !wasOpenRef.current && row) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setForm(EMPTY_BILLING_PROFILE_FORM);
			setClientErrors({});
			setFormCheckBanner(null);
			void loadProfile();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, row, loadProfile]);

	useEffect(() => {
		if (open) return;
		const el = returnFocusRef.current;
		if (el && typeof el.focus === "function") el.focus();
	}, [open]);

	useEffect(() => {
		if (!open || !form.pricing_group_id) {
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
	}, [form.pricing_group_id, open]);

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

	const fieldError = (field: BillingProfileFormField): string | undefined => clientErrors[field];

	const onFieldChange = (field: BillingProfileFormField, value: string) => {
		setForm(prev => ({...prev, [field]: value}));
		setClientErrors(prev => {
			const next = {...prev};
			delete next[field];
			return next;
		});
		setFormCheckBanner(null);
		setBannerError(null);
	};

	const focusFirstInvalidField = (errors: BillingProfileFormFieldErrors) => {
		const names = BILLING_PROFILE_FIELD_FOCUS_ORDER.filter(field => errors[field]);
		focusFirstFieldByName(dialogRef.current, names);
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || loading || !row) return;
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
			.patchAthleteBillingProfileV1(String(row.athlete_id), result.body)
			.then(() => {
				onSaved();
				onClose();
			})
			.catch(error => {
				const failure = toApiFailure(error);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
				if (failure.kind === "request") {
					setBannerError("Проверьте поля тарифа и попробуйте снова.");
				} else {
					setBannerError("Не удалось сохранить тариф. Проверьте сеть и попробуйте снова.");
				}
			})
			.finally(() => setSubmitting(false));
	};

	if (!open || !row) return null;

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
				aria-labelledby="tariff-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="tariff-modal-title" tabIndex={-1} ref={titleRef}>
						Индивидуальный тариф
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
				<DesignForm
					id="tariffProfileForm"
					className="billing-profile__form"
					onSubmit={handleSubmit}
					aria-busy={loading || undefined}
				>
					{loading ? (
						<p className="academy-field__hint" role="status">
							Загрузка тарифа…
						</p>
					) : null}
					{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
					{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError}/> : null}
					<BillingProfileFields
						form={form}
						fieldError={fieldError}
						onFieldChange={onFieldChange}
						groupOptions={groupOptions}
						idPrefix="tariff"
						athleteName={athleteName}
						variant="modal"
						fieldsDisabled={submitting || loading}
						groupPricing={groupPricing}
					/>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button
							type="submit"
							className="btn btn--gold"
							disabled={submitting || loading || !isBillingProfileFormDirty(form, baseline)}
						>
							Сохранить
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default TariffProfileModal;