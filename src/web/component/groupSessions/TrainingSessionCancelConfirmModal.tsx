import React, {ChangeEvent, FC, FormEvent, useEffect, useRef} from "react";
import {GROUP_TRAINING_SESSION_CANCEL_REASON_MAX} from "../../../api/constants/groupTrainingSessionFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import TextAreaField from "../common/text_area_field/TextAreaField";

export type TrainingSessionCancelConfirmModalProps = {
	open: boolean;
	intro: React.ReactNode;
	submitting: boolean;
	bannerError: string | null;
	reason: string;
	onReasonChange: (value: string) => void;
	onClose: () => void;
	onSubmit: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const TrainingSessionCancelConfirmModal: FC<TrainingSessionCancelConfirmModalProps> = ({
	open,
	intro,
	submitting,
	bannerError,
	reason,
	onReasonChange,
	onClose,
	onSubmit
}) => {
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);

	useEffect(() => {
		if (!open) return;
		returnFocusRef.current = document.activeElement as HTMLElement | null;
		window.requestAnimationFrame(() => titleRef.current?.focus());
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

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (submitting) return;
		onSubmit();
	};

	const onReasonInput = (event: ChangeEvent<HTMLTextAreaElement>) => {
		const next = event.target.value.slice(0, GROUP_TRAINING_SESSION_CANCEL_REASON_MAX);
		onReasonChange(next);
	};

	if (!open) return null;

	const displayBanner = bannerError ?? null;
	const submitLabel = submitting ? "Выполняется…" : bannerError ? "Повторить" : "Отменить тренировку";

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
				aria-labelledby="cancel-sessions-title"
				aria-describedby="cancel-sessions-desc"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="cancel-sessions-title" tabIndex={-1} ref={titleRef}>
						Отменить тренировку?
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
				<DesignForm id="cancelSessionsForm" onSubmit={handleSubmit}>
					{displayBanner ? (
						<p
							className="academy-alert academy-alert--error academy-modal__banner-error"
							role="alert"
							id="session-cancel-api-error-banner"
						>
							{displayBanner}
						</p>
					) : null}
					<p className="academy-modal__intro" id="cancel-sessions-desc">
						{intro}
					</p>
					<TextAreaField
						id="cancel-sessions-reason"
						name="reason"
						label="Причина (необязательно)"
						value={reason}
						onChange={onReasonInput}
						rows={3}
						maxLength={GROUP_TRAINING_SESSION_CANCEL_REASON_MAX}
						placeholder="Например: праздник, зал занят"
						useDesignKit
						fullWidth
						disabled={submitting}
					/>
					<footer className="academy-modal__foot">
						<button type="button" className="btn" disabled={submitting} onClick={onClose}>
							Отмена
						</button>
						<button type="submit" className="btn btn--primary" disabled={submitting}>
							{submitLabel}
						</button>
					</footer>
				</DesignForm>
			</div>
		</div>
	);
};

export default TrainingSessionCancelConfirmModal;