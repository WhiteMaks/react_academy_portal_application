import React, {ChangeEvent, FC, FormEvent, useEffect, useRef, useState} from "react";
import {GROUP_TRAINING_SESSION_CANCEL_REASON_MAX} from "../../../api/constants/groupTrainingSessionFieldLimits";
import DesignForm from "../common/design_form/DesignForm";
import TextAreaField from "../common/text_area_field/TextAreaField";

export type TrainingSessionRestoreConfirmModalProps = {
	open: boolean;
	intro: React.ReactNode;
	submitting: boolean;
	bannerError: string | null;
	reasonPlaceholder?: string;
	onClose: () => void;
	onSubmit: () => void;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const API_ERROR_BANNER = "Не удалось выполнить действие. Проверьте сеть и повторите попытку.";

const TrainingSessionRestoreConfirmModal: FC<TrainingSessionRestoreConfirmModalProps> = ({
	open,
	intro,
	submitting,
	bannerError,
	reasonPlaceholder = "Комментарий для себя",
	onClose,
	onSubmit
}) => {
	const [reason, setReason] = useState("");
	const titleRef = useRef<HTMLHeadingElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);

	useEffect(() => {
		if (!open) return;
		setReason("");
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

	if (!open) return null;

	const submitLabel = submitting ? "Выполняется…" : bannerError ? "Повторить" : "Восстановить";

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
				aria-labelledby="restore-sessions-title"
				aria-describedby="restore-sessions-desc"
				ref={dialogRef}
			>
				<header className="academy-modal__head">
					<h2 id="restore-sessions-title" tabIndex={-1} ref={titleRef}>
						Восстановить тренировку?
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
				<DesignForm id="restoreSessionsForm" onSubmit={handleSubmit}>
					{bannerError ? (
						<p
							className="academy-alert academy-alert--error academy-modal__banner-error"
							role="alert"
						>
							{bannerError}
						</p>
					) : null}
					<p className="academy-modal__intro" id="restore-sessions-desc">
						{intro}
					</p>
					<TextAreaField
						id="restore-sessions-reason"
						name="reason"
						label="Причина (необязательно)"
						value={reason}
						onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
							setReason(event.target.value.slice(0, GROUP_TRAINING_SESSION_CANCEL_REASON_MAX))
						}
						rows={3}
						maxLength={GROUP_TRAINING_SESSION_CANCEL_REASON_MAX}
						placeholder={reasonPlaceholder}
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

export default TrainingSessionRestoreConfirmModal;
export {API_ERROR_BANNER};