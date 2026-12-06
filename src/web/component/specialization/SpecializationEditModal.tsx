import React, {ChangeEvent, FC, FormEvent, useEffect, useRef, useState} from "react";
import PutSpecializationV1Request from "../../../api/models/specialization/PutSpecializationV1Request";
import SpecializationV1Response from "../../../api/models/specialization/SpecializationV1Response";
import {SPECIALIZATION_NAME_MAX_LEN, trimToMax} from "../../../api/constants/specializationFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import TextField from "../common/text_field/TextField";
import {specializationIsArchived} from "../../util/specializationDisplay";
import {
	SpecializationFormField,
	SpecializationFormFieldErrors,
	SpecializationFormValues
} from "./specializationFormTypes";
import {validateSpecializationEditForm} from "./specializationFormValidate";
import {SPECIALIZATION_FIELD_FOCUS_ORDER} from "./specializationFormTypes";

export type SpecializationEditModalProps = {
	open: boolean;
	submitting: boolean;
	target: SpecializationV1Response | null;
	bannerError?: string | null;
	serverFieldErrors?: SpecializationFormFieldErrors;
	onClose: () => void;
	onSave: (body: PutSpecializationV1Request) => void;
	onArchiveToggle: (archive: boolean) => void;
	onClearServerErrors?: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const SpecializationEditModal: FC<SpecializationEditModalProps> = ({
	open,
	submitting,
	target,
	bannerError,
	serverFieldErrors,
	onClose,
	onSave,
	onArchiveToggle,
	onClearServerErrors
}) => {
	const [form, setForm] = useState<SpecializationFormValues>({name: "", activity_status: "active"});
	const [clientErrors, setClientErrors] = useState<SpecializationFormFieldErrors>({});
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);

	const archived = target ? specializationIsArchived(target) : false;

	const fieldError = (field: SpecializationFormField): string | undefined =>
		clientErrors[field] ?? serverFieldErrors?.[field];

	useEffect(() => {
		if (open && target && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setForm({
				name: target.name,
				activity_status: target.activity_status === "inactive" ? "inactive" : "active"
			});
			setClientErrors({});
			setFormCheckBanner(null);
			onClearServerErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, target, onClearServerErrors]);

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

	const focusFirstInvalidField = (errors: SpecializationFormFieldErrors) => {
		const names = SPECIALIZATION_FIELD_FOCUS_ORDER.filter(field => errors[field]);
		focusFirstFieldByName(dialogRef.current, names);
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || !target) return;
		onClearServerErrors?.();
		const result = validateSpecializationEditForm(form);
		if (!result.ok) {
			setClientErrors(result.errors);
			setFormCheckBanner(FORM_CHECK_BANNER);
			focusFirstInvalidField(result.errors);
			return;
		}
		setClientErrors({});
		setFormCheckBanner(null);
		onSave({
			name: result.body.name,
			activity_status: archived ? target.activity_status : form.activity_status,
			archive: false
		});
	};

	if (!open || !target) return null;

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
				aria-labelledby="edit-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="edit-modal-title" tabIndex={-1} ref={titleRef}>
						Редактировать специализацию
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
				<DesignForm id="editForm" onSubmit={handleSubmit}>
					{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
					{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError}/> : null}
					<div className="academy-modal__sections">
						<TextField
							useDesignKit
							showRequiredIndicator
							required
							id="edit-spec-name"
							name="name"
							label="Название"
							autoComplete="off"
							maxLength={SPECIALIZATION_NAME_MAX_LEN}
							value={form.name}
							error={fieldError("name")}
							invalid={Boolean(fieldError("name"))}
							readOnly={submitting}
							onChange={(event: ChangeEvent<HTMLInputElement>) => {
								setForm(prev => ({
									...prev,
									name: trimToMax(event.target.value, SPECIALIZATION_NAME_MAX_LEN)
								}));
								setClientErrors({});
								setFormCheckBanner(null);
								onClearServerErrors?.();
							}}
						/>
						<label className="academy-field academy-field--full" htmlFor="edit-activity">
							<span className="academy-field__label" id="edit-activity-label">
								Активность
							</span>
							<select
								className="academy-field__control"
								id="edit-activity"
								name="activity_status"
								value={form.activity_status}
								disabled={submitting || archived}
								aria-labelledby="edit-activity-label"
								onChange={(event: ChangeEvent<HTMLSelectElement>) =>
									setForm(prev => ({
										...prev,
										activity_status: event.target.value === "inactive" ? "inactive" : "active"
									}))
								}
							>
								<option value="active">Активна</option>
								<option value="inactive">Неактивна</option>
							</select>
						</label>
						<div className="specializations-edit-modal__archive-row">
							<p className="specializations-edit-modal__archive-hint">
								Архив скрывает запись из выбора в новых группах и тренерах. Существующие ссылки сохраняются.
							</p>
							{archived ? (
								<button
									type="button"
									className="btn"
									disabled={submitting}
									onClick={() => onArchiveToggle(false)}
								>
									Восстановить из архива
								</button>
							) : (
								<button
									type="button"
									className="btn"
									disabled={submitting}
									onClick={() => onArchiveToggle(true)}
								>
									В архив
								</button>
							)}
						</div>
					</div>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button type="submit" className="btn btn--gold" disabled={submitting}>
							Сохранить
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default SpecializationEditModal;