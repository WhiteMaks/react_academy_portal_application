import React, {ChangeEvent, FC} from "react";
import {AthletePricingGroupOptionV1} from "../../../api/models/payments/AthleteBillingProfileV1Response";
import GroupPricingV1Response from "../../../api/models/payments/GroupPricingV1Response";
import TextField from "../common/text_field/TextField";
import {
	billingFormToPricingProfile,
	BillingProfileFormField,
	BillingProfileFormValues
} from "./billingProfileFormTypes";
import {billingModeSelectLabel, formatCentsRubles} from "../../util/paymentsDisplay";
import {billingMultiplierPricePreview} from "../../util/paymentRecordSuggestedCents";

export type BillingProfileFieldsProps = {
	form: BillingProfileFormValues;
	fieldError: (field: BillingProfileFormField) => string | undefined;
	onFieldChange: (field: BillingProfileFormField, value: string) => void;
	groupOptions: AthletePricingGroupOptionV1[];
	idPrefix: string;
	athleteName?: string;
	variant: "modal" | "detail";
	fieldsDisabled?: boolean;
	groupPricing?: GroupPricingV1Response | null;
	/** Карточка спортсмена (EPIC-FAMILY-001): гейт семейного тарифа. */
	familyMemberCount?: number;
	familyTariffActive?: boolean;
};

const BillingProfileFields: FC<BillingProfileFieldsProps> = ({
	form,
	fieldError,
	onFieldChange,
	groupOptions,
	idPrefix,
	athleteName,
	variant,
	fieldsDisabled = false,
	groupPricing = null,
	familyMemberCount = 0,
	familyTariffActive = false
}) => {
	const showCustom = form.tariff_override === "custom";
	const showMultiplier = form.tariff_override === "multiplier";
	const showExempt = form.tariff_override === "exempt";
	const showFamily = form.tariff_override === "family";
	const isDetailFamily = variant === "detail";
	const isMonthlyBilling = form.billing_mode === "monthly";
	const hasFamilyLinks = familyMemberCount >= 2;
	const familyOptionBlocked = !hasFamilyLinks || !isMonthlyBilling;
	const familyGateId = `${idPrefix}-tariff-family-gate`;
	const familyModeGateId = `${idPrefix}-tariff-family-mode-gate`;
	const showFamilyLinkGate =
		isDetailFamily && !hasFamilyLinks && form.tariff_override !== "family";
	const showFamilyModeGate =
		isDetailFamily && !isMonthlyBilling && hasFamilyLinks && form.tariff_override !== "family";
	const tariffOverrideDescribedBy =
		isDetailFamily && (showFamilyLinkGate || showFamilyModeGate)
			? [showFamilyLinkGate ? familyGateId : null, showFamilyModeGate ? familyModeGateId : null]
					.filter(Boolean)
					.join(" ")
			: undefined;
	const roundHintId = `${idPrefix}-round-hundreds-hint`;
	const pricingProfile = billingFormToPricingProfile(form);
	const multiplierPreview = showMultiplier
		? billingMultiplierPricePreview(pricingProfile, groupPricing)
		: null;

	return (
		<>
			{variant === "modal" ? (
				<p className="billing-profile__hint academy-modal__section-lead">
					Базовая цена — из <strong>группы тарификации</strong>. Спортсмен:{" "}
					<span>{athleteName ?? "—"}</span>.
				</p>
			) : null}
			<div className="academy-modal__sections">
				<section className="academy-modal__section" aria-labelledby={`${idPrefix}-mode-title`}>
					<h3 className="academy-modal__section-title" id={`${idPrefix}-mode-title`}>
						Режим и группа
					</h3>
					{variant === "detail" ? (
						<p className="billing-profile__hint">Базовая цена — из выбранной группы тарификации</p>
					) : null}
					<div className="academy-modal__form-grid">
						<label className="academy-field" htmlFor={`${idPrefix}-billing-mode`}>
							<span className="academy-field__label academy-field__label--required">Режим оплаты</span>
							<select
								className="academy-field__control"
								id={`${idPrefix}-billing-mode`}
								name="billing_mode"
								value={form.billing_mode}
								required
								disabled={fieldsDisabled}
								aria-invalid={Boolean(fieldError("billing_mode"))}
								onChange={(event: ChangeEvent<HTMLSelectElement>) =>
									onFieldChange("billing_mode", event.target.value)
								}
							>
								<option value="monthly">{billingModeSelectLabel("monthly")}</option>
								<option value="single_session">{billingModeSelectLabel("single_session")}</option>
							</select>
							{fieldError("billing_mode") ? (
								<p className="academy-field__error" role="alert">
									{fieldError("billing_mode")}
								</p>
							) : null}
						</label>
						<label className="academy-field" htmlFor={`${idPrefix}-pricing-group`}>
							<span className="academy-field__label academy-field__label--required">Группа тарификации</span>
							<select
								className="academy-field__control"
								id={`${idPrefix}-pricing-group`}
								name="pricing_group_id"
								value={form.pricing_group_id}
								required
								disabled={fieldsDisabled}
								aria-invalid={Boolean(fieldError("pricing_group_id"))}
								onChange={(event: ChangeEvent<HTMLSelectElement>) =>
									onFieldChange("pricing_group_id", event.target.value)
								}
							>
								<option value="" disabled>
									Выберите группу
								</option>
								{groupOptions.map(group => (
									<option key={group.id} value={group.id}>
										{group.name}
									</option>
								))}
							</select>
							{fieldError("pricing_group_id") ? (
								<p className="academy-field__error" role="alert">
									{fieldError("pricing_group_id")}
								</p>
							) : null}
						</label>
					</div>
				</section>
				<section className="academy-modal__section" aria-labelledby={`${idPrefix}-override-title`}>
					<h3 className="academy-modal__section-title" id={`${idPrefix}-override-title`}>
						Переопределение цены
					</h3>
					<label className="academy-field academy-field--full" htmlFor={`${idPrefix}-tariff-override`}>
						<span className="academy-field__label academy-field__label--required">Тариф</span>
						<select
							className="academy-field__control"
							id={`${idPrefix}-tariff-override`}
							name="tariff_override"
							value={form.tariff_override}
							required
							disabled={fieldsDisabled}
							aria-invalid={Boolean(fieldError("tariff_override"))}
							aria-describedby={tariffOverrideDescribedBy}
							onChange={(event: ChangeEvent<HTMLSelectElement>) =>
								onFieldChange("tariff_override", event.target.value)
							}
						>
							<option value="inherit_group">Как у группы</option>
							<option value="exempt">Бесплатно</option>
							<option value="custom">Своя цена</option>
							<option value="multiplier">Скидка / надбавка</option>
							{isDetailFamily ? (
								<option value="family" disabled={familyOptionBlocked}>
									Семейный
								</option>
							) : null}
						</select>
						{showFamilyLinkGate ? (
							<p
								className="academy-field__hint billing-profile__family-gate"
								id={familyGateId}
							>
								Доступно при двух и более связанных спортсменах.
							</p>
						) : null}
						{showFamilyModeGate ? (
							<p
								className="academy-field__hint billing-profile__family-gate"
								id={familyModeGateId}
							>
								Семейный тариф доступен только при режиме «Месячный абонемент».
							</p>
						) : null}
						{fieldError("tariff_override") ? (
							<p className="academy-field__error" role="alert">
								{fieldError("tariff_override")}
							</p>
						) : null}
					</label>
					{showCustom ? (
						<div className="billing-profile__override-panel billing-profile__amounts-grid">
							<TextField
								id={`${idPrefix}-monthly-rub`}
								label="Месяц, ₽"
								name="monthly_amount_rubles"
								type="number"
								min={0}
								step="0.01"
								inputMode="decimal"
								value={form.monthly_amount_rubles}
								disabled={fieldsDisabled}
								invalid={Boolean(fieldError("monthly_amount_rubles"))}
								error={fieldError("monthly_amount_rubles")}
								useDesignKit
								onChange={event => onFieldChange("monthly_amount_rubles", event.target.value)}
							/>
							<TextField
								id={`${idPrefix}-session-rub`}
								label="Разовое, ₽"
								name="session_amount_rubles"
								type="number"
								min={0}
								step="0.01"
								inputMode="decimal"
								value={form.session_amount_rubles}
								disabled={fieldsDisabled}
								invalid={Boolean(fieldError("session_amount_rubles"))}
								error={fieldError("session_amount_rubles")}
								useDesignKit
								onChange={event => onFieldChange("session_amount_rubles", event.target.value)}
							/>
						</div>
					) : null}
					{showMultiplier ? (
						<div className="billing-profile__override-panel">
							<TextField
								id={`${idPrefix}-multiplier`}
								label="Множитель к цене группы"
								name="group_price_multiplier"
								type="number"
								min={0}
								step="0.01"
								inputMode="decimal"
								placeholder="0.8 (= −20%)"
								value={form.group_price_multiplier}
								disabled={fieldsDisabled}
								invalid={Boolean(fieldError("group_price_multiplier"))}
								error={fieldError("group_price_multiplier")}
								useDesignKit
								onChange={event => onFieldChange("group_price_multiplier", event.target.value)}
							/>
							<p className="academy-field__hint">
								1,0 — цена группы без изменений; 0,8 — скидка 20&nbsp;%</p>
							<label className="billing-profile__checkbox-row" htmlFor={`${idPrefix}-round-hundreds`}>
								<input
									type="checkbox"
									id={`${idPrefix}-round-hundreds`}
									name="round_tariff_to_hundreds"
									value="true"
									checked={form.round_tariff_to_hundreds === "true"}
									disabled={fieldsDisabled}
									aria-describedby={
										form.round_tariff_to_hundreds === "true" ? roundHintId : undefined
									}
									onChange={(event: ChangeEvent<HTMLInputElement>) =>
										onFieldChange(
											"round_tariff_to_hundreds",
											event.target.checked ? "true" : "false"
										)
									}
								/>
								<span>Округление до сотен</span>
							</label>
							{form.round_tariff_to_hundreds === "true" ? (
								<p
									className="billing-profile__hint billing-profile__hint--rounding"
									id={roundHintId}
								>
									Итог кратен 100&nbsp;₽. Остаток ≤ 50&nbsp;₽ — в пользу клиента, &gt; 50&nbsp;₽ — в
									пользу клуба.
								</p>
							) : null}
							<div
								className="billing-profile__due-preview"
								role="status"
								hidden={!multiplierPreview?.visible ? true : undefined}
							>
								{multiplierPreview?.needsPricing ? (
									<p className="billing-profile__hint">Загрузка цены выбранной группы…</p>
								) : null}
								{multiplierPreview?.needsMultiplier ? (
									<p className="billing-profile__hint">Укажите множитель — покажем итоговую стоимость.</p>
								) : null}
								{multiplierPreview?.monthly ? (
									<>
										<p className="billing-profile__due-preview-title">
											Месяц к оплате:{" "}
											<strong>{formatCentsRubles(multiplierPreview.monthly.finalCents)}</strong>
										</p>
										{multiplierPreview.monthly.breakdown ? (
											<p className="billing-profile__hint billing-profile__hint--rounding-breakdown">
												{multiplierPreview.monthly.breakdown}
											</p>
										) : null}
									</>
								) : null}
								{multiplierPreview?.session ? (
									<>
										<p className="billing-profile__due-preview-title">
											Разовое занятие:{" "}
											<strong>{formatCentsRubles(multiplierPreview.session.finalCents)}</strong>
										</p>
										{multiplierPreview.session.breakdown ? (
											<p className="billing-profile__hint billing-profile__hint--rounding-breakdown">
												{multiplierPreview.session.breakdown}
											</p>
										) : null}
									</>
								) : null}
							</div>
						</div>
					) : null}
					{showExempt ? (
						<div className="billing-profile__exempt-note">
							<p className="billing-profile__hint">
								Спортсмен <strong>не платит</strong> по тарифу группы: оплату не начисляем, долг по
								абонементу не копится.
							</p>
						</div>
					) : null}
					{showFamily ? (
						<div className="billing-profile__family-note">
							<p className="billing-profile__hint">
								Тариф синхронизируется со всей связанной семьёй: при выборе у одного участника
								действует для всех связанных спортсменов.
							</p>
							{familyTariffActive ? (
								<p className="billing-profile__hint billing-profile__family-sync">
									Как у семьи — у всех участников связи в профиле оплаты выбран «Семейный».
								</p>
							) : null}
						</div>
					) : null}
				</section>
				<section className="academy-modal__section" aria-labelledby={`${idPrefix}-access-title`}>
					<h3 className="academy-modal__section-title" id={`${idPrefix}-access-title`}>
						Допуск на тренировки
					</h3>
					<label className="academy-field academy-field--full" htmlFor={`${idPrefix}-access`}>
						<span className="academy-field__label academy-field__label--required">При задолженности</span>
						<select
							className="academy-field__control"
							id={`${idPrefix}-access`}
							name="training_access_when_in_debt"
							value={form.training_access_when_in_debt}
							required
							disabled={fieldsDisabled}
							aria-invalid={Boolean(fieldError("training_access_when_in_debt"))}
							onChange={(event: ChangeEvent<HTMLSelectElement>) =>
								onFieldChange("training_access_when_in_debt", event.target.value)
							}
						>
							<option value="allow">Разрешить посещение</option>
							<option value="deny">Запретить посещение</option>
						</select>
					</label>
				</section>
			</div>
		</>
	);
};

export default BillingProfileFields;