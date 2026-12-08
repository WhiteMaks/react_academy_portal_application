import React, {FC, FormEvent, useEffect, useRef, useState} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import CoachV1Response from "../../../api/models/coach/CoachV1Response";
import HallV1Response from "../../../api/models/hall/HallV1Response";
import PostGroupV1Request from "../../../api/models/group/PostGroupV1Request";
import {fetchAllActiveCoaches} from "../../../api/util/fetchAllActiveCoaches";
import {fetchAllActiveHalls} from "../../../api/util/fetchAllActiveHalls";
import {fetchAllActiveSpecializations} from "../../../api/util/fetchAllActiveSpecializations";
import {mergeCurrentSpecializationOption} from "../../../api/util/mergeCurrentSpecializationOption";
import DesignForm from "../common/design_form/DesignForm";
import {FORM_CHECK_BANNER} from "../common/design_form/formContract";
import FormCheckBanner from "../common/form_check_banner/FormCheckBanner";
import GroupFormFields from "./GroupFormFields";
import {
	GROUP_FIELD_FOCUS_ORDER,
	GroupCoachRowErrors,
	GroupFormField,
	GroupFormFieldErrors,
	GroupFormValues,
	EMPTY_GROUP_FORM
} from "./groupFormTypes";
import {
	clearGroupFieldErrorsOnChange,
	focusFirstGroupFormError,
	updateGroupCoachIds,
	updateGroupFormValue
} from "./groupFormFieldUtils";
import {validateGroupCreateForm} from "./groupFormValidate";

export type GroupCreateModalProps = {
	open: boolean;
	submitting: boolean;
	bannerError?: string | null;
	serverFieldErrors?: GroupFormFieldErrors;
	serverCoachRowErrors?: GroupCoachRowErrors;
	onClose: () => void;
	onSubmit: (body: PostGroupV1Request) => void;
	onClearServerErrors?: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const GroupCreateModal: FC<GroupCreateModalProps> = ({
	open,
	submitting,
	bannerError,
	serverFieldErrors,
	serverCoachRowErrors,
	onClose,
	onSubmit,
	onClearServerErrors
}) => {
	const [form, setForm] = useState<GroupFormValues>(EMPTY_GROUP_FORM);
	const [clientErrors, setClientErrors] = useState<GroupFormFieldErrors>({});
	const [clientCoachRowErrors, setClientCoachRowErrors] = useState<GroupCoachRowErrors>({});
	const [formCheckBanner, setFormCheckBanner] = useState<string | null>(null);
	const [coachOptions, setCoachOptions] = useState<CoachV1Response[]>([]);
	const [hallOptions, setHallOptions] = useState<HallV1Response[]>([]);
	const [specializationOptions, setSpecializationOptions] = useState(
		mergeCurrentSpecializationOption([])
	);
	const [optionsLoading, setOptionsLoading] = useState(false);
	const [optionsError, setOptionsError] = useState<string | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const wasOpenRef = useRef(false);

	const fieldError = (field: GroupFormField): string | undefined =>
		clientErrors[field] ?? serverFieldErrors?.[field];

	const coachRowError = (index: number): string | undefined =>
		clientCoachRowErrors[index] ?? serverCoachRowErrors?.[index];

	const mergedCoachRowErrors: GroupCoachRowErrors = {
		...serverCoachRowErrors,
		...clientCoachRowErrors
	};

	useEffect(() => {
		if (open && !wasOpenRef.current) {
			returnFocusRef.current = document.activeElement as HTMLElement | null;
			setForm(EMPTY_GROUP_FORM);
			setClientErrors({});
			setClientCoachRowErrors({});
			setFormCheckBanner(null);
			setOptionsError(null);
			onClearServerErrors?.();
			window.requestAnimationFrame(() => titleRef.current?.focus());
		}
		wasOpenRef.current = open;
	}, [open, onClearServerErrors]);

	useEffect(() => {
		if (!open) return;
		let cancelled = false;
		setOptionsLoading(true);
		setOptionsError(null);
		const service = AcademyPortalService.getInstance();
		void Promise.all([
			fetchAllActiveCoaches(service),
			fetchAllActiveHalls(service),
			fetchAllActiveSpecializations(service)
		])
			.then(([coaches, halls, specializations]) => {
				if (cancelled) return;
				setCoachOptions(coaches);
				setHallOptions(halls);
				setSpecializationOptions(mergeCurrentSpecializationOption(specializations));
			})
			.catch(() => {
				if (cancelled) return;
				setOptionsError("Не удалось загрузить тренеров и залы. Закройте модалку и попробуйте снова.");
			})
			.finally(() => {
				if (!cancelled) setOptionsLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [open]);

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

	const onFieldChange = (key: keyof GroupFormValues, value: string) => {
		setForm(prev => updateGroupFormValue(prev, key, value));
		setClientErrors(prev => clearGroupFieldErrorsOnChange(prev, key));
		setFormCheckBanner(null);
		onClearServerErrors?.();
	};

	const onCoachIdsChange = (coachIds: string[]) => {
		setForm(prev => updateGroupCoachIds(prev, coachIds));
		setClientCoachRowErrors({});
		setFormCheckBanner(null);
		onClearServerErrors?.();
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting || optionsLoading) return;
		onClearServerErrors?.();
		const result = validateGroupCreateForm(form);
		if (!result.ok) {
			setClientErrors(result.errors);
			setClientCoachRowErrors(result.coachRowErrors);
			setFormCheckBanner(FORM_CHECK_BANNER);
			focusFirstGroupFormError(
				dialogRef.current,
				result.errors,
				result.coachRowErrors,
				GROUP_FIELD_FOCUS_ORDER
			);
			return;
		}
		setClientErrors({});
		setClientCoachRowErrors({});
		setFormCheckBanner(null);
		if (specializationOptions.length === 0) {
			return;
		}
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
				aria-labelledby="group-modal-title"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="group-modal-title" tabIndex={-1} ref={titleRef}>
						Новая группа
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
				<DesignForm id="groupCreateForm" onSubmit={handleSubmit}>
					{optionsError ? (
						<p className="academy-alert academy-alert--error" role="alert">
							{optionsError}
						</p>
					) : null}
					{formCheckBanner ? <FormCheckBanner message={formCheckBanner}/> : null}
					{bannerError && !formCheckBanner ? <FormCheckBanner message={bannerError}/> : null}
					<GroupFormFields
						mode="create"
						showSectionLead
						form={form}
						fieldError={fieldError}
						coachRowError={coachRowError}
						coachRowErrors={mergedCoachRowErrors}
						onFieldChange={onFieldChange}
						onCoachIdsChange={onCoachIdsChange}
						idPrefix="group-create"
						coachOptions={coachOptions}
						hallOptions={hallOptions}
						specializationOptions={specializationOptions}
						fieldsDisabled={submitting || optionsLoading}
					/>
					<footer className="academy-modal__actions">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button
							type="submit"
							className="btn btn--gold"
							disabled={submitting || optionsLoading || specializationOptions.length === 0}
						>
							Сохранить
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default GroupCreateModal;