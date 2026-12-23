import React, {FC} from "react";
import AthleteBillingSummaryV1 from "../../../api/models/athlete/AthleteBillingSummaryV1";
import {athleteTariffCellView} from "../../util/athleteTariffCellDisplay";

export type AthleteTariffCellProps = {
	summary?: AthleteBillingSummaryV1 | null;
};

const AthleteTariffCell: FC<AthleteTariffCellProps> = ({summary}) => {
	const view = athleteTariffCellView(summary);
	const cellClass = ["athletes-tariff-cell", view.exempt ? "athletes-tariff-cell--exempt" : ""]
		.filter(Boolean)
		.join(" ");

	return (
		<td data-label="Тариф">
			<div className={cellClass}>
				<span className="athletes-tariff-cell__mode">{view.mode}</span>
				{view.override ? (
					<span className="athletes-tariff-cell__override">{view.override}</span>
				) : null}
				<span className="athletes-tariff-cell__amount">{view.amount}</span>
			</div>
		</td>
	);
};

export default AthleteTariffCell;