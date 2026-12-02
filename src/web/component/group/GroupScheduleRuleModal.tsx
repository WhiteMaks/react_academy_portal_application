import React, {FC, FormEvent, useEffect, useRef, useState} from "react";
import GroupScheduleRuleV1Response from "../../../api/models/group/GroupScheduleRuleV1Response";
import {SCHEDULE_RULE_NOTE_MAX_LEN, trimToMax} from "../../../api/constants/groupFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import TextField from "../common/text_field/TextField";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import {
	EMPTY_SCHEDULE_RULE_FORM,
	ruleResponseToFormValues,
	ScheduleRecurrence,
	ScheduleRuleFieldErrors,
	ScheduleRuleFormValues
} from "./scheduleRuleFormTypes";
import {validateScheduleRuleForm} from "./scheduleRuleFormValidate";
import {maskRuDateInput} from "../../util/athleteDisplay";
import {maskTimeInput, normalizeTime24OnBlur, TIME_24_PLACEHOLDER} from "../../util/timeInput";
import PostGroupScheduleRuleV1Request from "../../../api/models/group/PostGroupScheduleRuleV1Request";

const WEEKDAY_OPTIONS = [
	{value: 1, label: "Пн"},
	{value: 2, label: "Вт"},
	{value: 3, label: "Ср"},
	{value: 4, label: "Чт"},
	{value: 5, label: "Пт"},
	{value: 6, label: "Сб"},
	{value: 7, label: "Вс"}
] as const;

export type ScheduleRuleCalendarGroupField =
	| {
			mode: "create";
			value: string;
			options: {id: number; name: string}[];
			error?: string;
			onChange: (groupId: string) => void;
	  }
	| {
			mode: "edit";
			groupName: string;
	  };

export type GroupScheduleRuleModalProps = {
	open: boolean;
	mode: "create" | "edit";
	initialRule?: GroupScheduleRuleV1Response;
	submitting: boolean;
	bannerError?: string | null;
	serverFieldErrors?: ScheduleRuleFieldErrors;
	calendarGroupField?: ScheduleRuleCalendarGroupField;
	onClose: () => void;
	onSubmit: (body: PostGroupScheduleRuleV1Request) => void;
	onClearServerErrors?: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const GroupScheduleRuleModal: FC<GroupScheduleRuleModalProps> = ({
	open,
	mode,
	initialRule,
	submitting,
	bannerError,
	serverFieldErrors,
	calendarGroupField,
	onClose,
	onSubmit,
	onClearServerErrors
}) => {
	const [form, setForm] = useState<ScheduleRuleFormValues>(EMPTY_SCHEDULE_RULE_FORM);
	const [clientErrors, setClientErrors] = useState<ScheduleRuleFieldErrors>({});
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);

	const title = mode === "edit" ? "Изменить правило расписания" : "Новое правило расписания";

	const fieldError = (field: keyof ScheduleRuleFormValues | "days_of_week"): string | undefined =>
		clientErrors[field] ?? serverFieldErrors?.[field];

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setForm(
				mode === "edit" && initialRule ? ruleResponseToFormValues(initialRule) : EMPTY_SCHEDULE_RULE_FORM
			);
			setClientErrors({});
			setFormCheckBanner(null);
			onClearServerErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, mode, initialRule, onClearServerErrors]);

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

	const setRecurrence = (next: ScheduleRecurrence) => {
		setForm(prev => ({...prev, recurrence: next}));
		setClientErrors(prev => {
			const copy = {...prev};
			delete copy.once_date;
			delete copy.days_of_week;
			return copy;
		});
		setFormCheckBanner(null);
		onClearServerErrors?.();
	};

	const toggleDay = (day: number) => {
		setForm(prev => {
			const has = prev.days_of_week.includes(day);
			const days = has ? prev.days_of_week.filter(d => d !== day) : [...prev.days_of_week, day];
			return {...prev, days_of_week: days};
		});
		setClientErrors(prev => {
			const copy = {...prev};
			delete copy.days_of_week;
			return copy;
		});
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting) return;
		onClearServerErrors?.();
		const result = validateScheduleRuleForm(form);
		if (!result.ok) {
			setClientErrors(result.errors);
			setFormCheckBanner(FORM_CHECK_BANNER);
			const names = Object.keys(result.errors);
			focusFirstFieldByName(dialogRef.current, names);
			return;
		}
		setClientErrors({});
		setFormCheckBanner(null);
		onSubmit(result.body);
	};

	if (!open) return null;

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
				aria-labelledby="rule-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="rule-modal-title" tabIndex={-1} ref={titleRef}>
						{title}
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
				<DesignForm id="ruleCreateForm" onSubmit={handleSubmit}>
					{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
					{bannerError && !formCheckBanner ? (
						<p className="academy-alert academy-alert--error academy-modal__banner-error" role="alert">
							{bannerError}
						</p>
					) : null}
					<div className="academy-modal__sections">
						{calendarGroupField?.mode === "create" ? (
							<label className="academy-field academy-field--full schedule-rule-modal__group">
								<span className="academy-field__label academy-field__label--required">Группа</span>
								<select
									className="academy-field__control"
									name="group_id"
									required
									value={calendarGroupField.value}
									disabled={submitting}
									aria-invalid={Boolean(calendarGroupField.error)}
									onChange={event => calendarGroupField.onChange(event.target.value)}
								>
									<option value="">Выберите группу</option>
									{calendarGroupField.options.map(option => (
										<option key={option.id} value={option.id}>
											{option.name}
										</option>
									))}
								</select>
								{calendarGroupField.error ? (
									<p className="academy-field__error" role="alert">
										{calendarGroupField.error}
									</p>
								) : null}
							</label>
						) : null}
						{calendarGroupField?.mode === "edit" ? (
							<label className="academy-field academy-field--full schedule-rule-modal__group">
								<span className="academy-field__label">Группа</span>
								<input
									className="academy-field__control"
									type="text"
									value={calendarGroupField.groupName}
									readOnly
									aria-readonly="true"
								/>
							</label>
						) : null}
						<fieldset className="academy-modal__section academy-modal__section--grouped">
							<legend className="academy-modal__section-title">Тип повтора</legend>
							<div className="groups-detail__recurrence-tabs" role="group" aria-label="Тип повтора">
								{(["once", "daily", "weekly"] as const).map(key => (
									<button
										key={key}
										type="button"
										className="groups-detail__recurrence-tab"
										aria-pressed={form.recurrence === key}
										disabled={submitting}
										onClick={() => setRecurrence(key)}
									>
										{key === "once" ? "Разово" : key === "daily" ? "Каждый день" : "Каждую неделю"}
									</button>
								))}
							</div>
							<input type="hidden" name="recurrence" value={form.recurrence} readOnly/>
						</fieldset>

						{form.recurrence === "once" ? (
							<div className="groups-detail__recurrence-panel">
								<TextField
									useDesignKit
									id="rule-once-date"
									showRequiredIndicator
									required
									name="once_date"
									label="Дата занятия"
									inputMode="numeric"
									placeholder="дд.мм.гггг"
									autoComplete="off"
									value={form.once_date}
									error={fieldError("once_date")}
									invalid={Boolean(fieldError("once_date"))}
									readOnly={submitting}
									onChange={event => {
										setForm(prev => ({...prev, once_date: maskRuDateInput(event.target.value)}));
										setClientErrors(prev => {
											const copy = {...prev};
											delete copy.once_date;
											return copy;
										});
									}}
								/>
							</div>
						) : null}

						{form.recurrence === "daily" ? (
							<div className="groups-detail__recurrence-panel">
								<p className="academy-field__hint">
									Занятие повторяется каждый день в указанное время в зале группы.
								</p>
							</div>
						) : null}

						{form.recurrence === "weekly" ? (
							<div className="groups-detail__recurrence-panel">
								<fieldset className="academy-field academy-field--full">
									<legend className="academy-field__label academy-field__label--required">
										Дни недели
									</legend>
									<div className="groups-detail__weekdays">
										{WEEKDAY_OPTIONS.map(day => (
											<label key={day.value} className="groups-detail__weekday">
												<input
													type="checkbox"
													name="dow"
													value={day.value}
													checked={form.days_of_week.includes(day.value)}
													disabled={submitting}
													onChange={() => toggleDay(day.value)}
												/>
												<span>{day.label}</span>
											</label>
										))}
									</div>
									{fieldError("days_of_week") ? (
										<p className="academy-field__error" role="alert">
											{fieldError("days_of_week")}
										</p>
									) : null}
								</fieldset>
							</div>
						) : null}

						<div className="academy-modal__form-grid">
							<TextField
								useDesignKit
								id="rule-start-time"
								showRequiredIndicator
								required
								name="start_time"
								label="Начало"
								type="text"
								inputMode="numeric"
								autoComplete="off"
								placeholder={TIME_24_PLACEHOLDER}
								maxLength={5}
								value={form.start_time}
								error={fieldError("start_time")}
								invalid={Boolean(fieldError("start_time"))}
								readOnly={submitting}
								onChange={event => {
									setForm(prev => ({...prev, start_time: maskTimeInput(event.target.value)}));
									setClientErrors(prev => {
										const copy = {...prev};
										delete copy.start_time;
										delete copy.end_time;
										return copy;
									});
								}}
								onBlur={event => {
									const next = normalizeTime24OnBlur(event.target.value);
									if (next !== form.start_time) {
										setForm(prev => ({...prev, start_time: next}));
									}
								}}
							/>
							<TextField
								useDesignKit
								id="rule-end-time"
								showRequiredIndicator
								required
								name="end_time"
								label="Окончание"
								type="text"
								inputMode="numeric"
								autoComplete="off"
								placeholder={TIME_24_PLACEHOLDER}
								maxLength={5}
								value={form.end_time}
								error={fieldError("end_time")}
								invalid={Boolean(fieldError("end_time"))}
								readOnly={submitting}
								onChange={event => {
									setForm(prev => ({...prev, end_time: maskTimeInput(event.target.value)}));
									setClientErrors(prev => {
										const copy = {...prev};
										delete copy.end_time;
										return copy;
									});
								}}
								onBlur={event => {
									const next = normalizeTime24OnBlur(event.target.value);
									if (next !== form.end_time) {
										setForm(prev => ({...prev, end_time: next}));
									}
								}}
							/>
							<div className="academy-field academy-field--full">
								<TextField
									useDesignKit
									id="rule-until-date"
									name="until_date"
									label="Повторять по дату (необязательно)"
									inputMode="numeric"
									placeholder="дд.мм.гггг"
									autoComplete="off"
									value={form.until_date}
									error={fieldError("until_date")}
									invalid={Boolean(fieldError("until_date"))}
									readOnly={submitting}
									onChange={event => {
										setForm(prev => ({...prev, until_date: maskRuDateInput(event.target.value)}));
										setClientErrors(prev => {
											const copy = {...prev};
											delete copy.until_date;
											return copy;
										});
									}}
								/>
								<p className="academy-field__hint">Пусто — бессрочно.</p>
							</div>
						</div>
						<TextField
							useDesignKit
							id="rule-note"
							name="note"
							label="Примечание"
							maxLength={SCHEDULE_RULE_NOTE_MAX_LEN}
							placeholder="Комментарий к правилу"
							value={form.note}
							error={fieldError("note")}
							invalid={Boolean(fieldError("note"))}
							readOnly={submitting}
							onChange={event =>
								setForm(prev => ({
									...prev,
									note: trimToMax(event.target.value, SCHEDULE_RULE_NOTE_MAX_LEN)
								}))
							}
						/>
					</div>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button type="submit" className="btn btn--gold" disabled={submitting}>
							{submitting ? "Сохранение…" : "Сохранить"}
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default GroupScheduleRuleModal;