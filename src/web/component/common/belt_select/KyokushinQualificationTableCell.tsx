import React, {FC} from "react";
import {getKyokushinQualification} from "../../../../api/constants/kyokushinQualifications";

export type KyokushinQualificationTableCellProps = {
	code?: string | null;
};

const KyokushinQualificationTableCell: FC<KyokushinQualificationTableCellProps> = ({code}) => {
	const trimmed = code?.trim();
	const entry = trimmed ? getKyokushinQualification(trimmed) : undefined;
	if (!entry) {
		return <>—</>;
	}
	const swatchClass =
		entry.beltSwatch === "dan"
			? "belt-select__swatch--dan"
			: `belt-select__swatch--${entry.code}`;
	return (
		<span className="data-table__belt-cell">
			<span className={`belt-select__swatch ${swatchClass}`} aria-hidden="true" />
			<span className="data-table__belt-cell-label">{entry.label}</span>
		</span>
	);
};

export default KyokushinQualificationTableCell;