import React, {ChangeEvent, FC, FormEvent, useEffect, useRef, useState} from "react";
import PostSpecializationV1Request from "../../../api/models/specialization/PostSpecializationV1Request";
import {SPECIALIZATION_NAME_MAX_LEN, trimToMax} from "../../../api/constants/specializationFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER, focusFirstFieldByName} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import TextField from "../common/text_field/TextField";
import {
	SPECIALIZATION_FIELD_FOCUS_ORDER,
	SpecializationFormField,
	SpecializationFormFieldErrors
} from "./specializationFormTypes";
import {validateSpecializationCreateForm} from "./specializationFormValidate";

export type SpecializationCreateModalProps = {
	open: boolean;
	submitting: boolean;
	bannerError?: string | null;
	serverFieldErrors?: SpecializationFormFieldErrors;
	onClose: () => void;
	onSubmit: (body: PostSpecializationV1Request) => void;
	onClearServerErrors?: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const SpecializationCreateModal: FC<SpecializationCreateModalProps> = ({
	open,
	submitting,
	bannerError,
	serverFieldErrors,
	onClose,
	onSubmit,
	onClearServerErrors
}) => {
	const [name, setName] = useState("");
	const [clientErrors, setClientErrors] = useState<SpecializationFormFieldErrors>({});
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);

	const fieldError = (field: SpecializationFormField): string | undefined =>
		clientErrors[field] ?? serverFieldErrors?.[field];

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setName("");
			setClientErrors({});
			setFormCheckBanner(null);
			onClearServerErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, onClearServerErrors]);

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
		if (submitting) return;
		onClearServerErrors?.();
		const result = validateSpecializationCreateForm({name});
		if (!result.ok) {
			setClientErrors(result.errors);
			setFormCheckBanner(FORM_CHECK_BANNER);
			focusFirstInvalidField(result.errors);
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
				aria-labelledby="create-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="create-modal-title" tabIndex={-1} ref={titleRef}>
						Новая специализация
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
				<DesignForm id="createForm" onSubmit={handleSubmit}>
					{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
					{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError}/> : null}
					<div className="academy-modal__sections">
						<TextField
							useDesignKit
							showRequiredIndicator
							required
							id="create-spec-name"
							name="name"
							label="Название"
							autoComplete="off"
							maxLength={SPECIALIZATION_NAME_MAX_LEN}
							value={name}
							error={fieldError("name")}
							invalid={Boolean(fieldError("name"))}
							readOnly={submitting}
							onChange={(event: ChangeEvent<HTMLInputElement>) => {
								setName(trimToMax(event.target.value, SPECIALIZATION_NAME_MAX_LEN));
								setClientErrors({});
								setFormCheckBanner(null);
								onClearServerErrors?.();
							}}
						/>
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

export default SpecializationCreateModal;