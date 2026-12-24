import React, {FC} from "react";
import {formatCentsRubles} from "../../util/paymentsDisplay";
import {FamilyPaymentPreviewView} from "../../util/familyPaymentPreviewDisplay";

export type FamilyPaymentPreviewProps = {
	preview: FamilyPaymentPreviewView;
};

const FamilyPaymentPreview: FC<FamilyPaymentPreviewProps> = ({preview}) => {
	const showPeriod = preview.months > 1;
	return (
		<div
			className="family-payment-preview billing-profile__due-preview"
			role="status"
			aria-live="polite"
		>
			<p className="billing-profile__due-preview-title">
				Семейный платёж: <strong>{formatCentsRubles(preview.totalCents)}</strong>
			</p>
			{showPeriod ? (
				<p className="family-payment-preview__period">
					Период: <strong>{preview.months}</strong> мес. (сумма и занятия × {preview.months} к расчёту за 1
					мес.)
				</p>
			) : null}
			<dl className="family-payment-preview__breakdown">
				<div>
					<dt>За месяц по участникам</dt>
					<dd>{preview.slotsBreakdownLine}</dd>
				</div>
			</dl>
			<p className="family-payment-preview__scope">
				Один платёж от плательщика; занятия начисляются каждому участнику связи.
			</p>
			<p
				className="academy-alert academy-alert--notice family-payment-preview__sessions"
				role="status"
			>
				Каждому участнику: <strong>+{preview.sessionsEach}</strong> занятий (
				<span>{preview.sessionsFormula}</span>)
			</p>
		</div>
	);
};

export default FamilyPaymentPreview;