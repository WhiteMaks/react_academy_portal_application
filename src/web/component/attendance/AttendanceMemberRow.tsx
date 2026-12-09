import React, {FC} from "react";
import AthletePaymentAlertV1 from "../../../api/models/attendance/AthletePaymentAlertV1";
import AttendanceWarningV1 from "../../../api/models/attendance/AttendanceWarningV1";
import GroupMemberV1Response from "../../../api/models/group/GroupMemberV1Response";
import {formatAgeRu, formatPersonName} from "../../util/athleteDisplay";
import {
	attendanceRowSessionsWarningClass,
	paymentAlertSessionsBadge
} from "../../util/sessionsAttendanceDisplay";

export type AttendanceStatus = "present" | "absent" | "sick";

export type AttendanceMemberRowProps = {
	member: GroupMemberV1Response;
	status: AttendanceStatus | null;
	paymentAlert?: AthletePaymentAlertV1;
	sessionsWarning?: AttendanceWarningV1;
	onStatus: (status: AttendanceStatus | null) => void;
};

const toggleClass = (selected: boolean, variant: AttendanceStatus): string => {
	const base = `attendance-toggle attendance-toggle--${variant}`;
	return selected ? `${base} is-selected` : base;
};

const AttendanceMemberRow: FC<AttendanceMemberRowProps> = ({
	member,
	status,
	paymentAlert,
	sessionsWarning,
	onStatus
}) => {
	const name = formatPersonName(member.first_name, member.last_name, member.patronymic);
	const alertBadge = paymentAlert ? paymentAlertSessionsBadge(paymentAlert) : null;
	const rowClass = attendanceRowSessionsWarningClass(sessionsWarning);

	const metaText = sessionsWarning
		? sessionsWarning.message
		: paymentAlert?.detail && !alertBadge
			? paymentAlert.detail
			: formatAgeRu(member.birth_date);

	return (
		<li className={rowClass}>
			<div className="attendance-row__person">
				<p className="attendance-row__name-line">
					<span className="attendance-row__name-text" title={name}>
						{name}
					</span>
					{alertBadge ? (
						<span className={alertBadge.className} title={alertBadge.title}>
							{alertBadge.showIcon ? (
								<span className="wallet-badge__icon" aria-hidden="true">
									!
								</span>
							) : null}
							{alertBadge.label}
						</span>
					) : null}
				</p>
				<p
					className={
						sessionsWarning
							? "attendance-row__meta attendance-sessions-warning"
							: "attendance-row__meta"
					}
					{...(sessionsWarning ? {"data-warning": sessionsWarning.code} : {})}
				>
					{metaText}
				</p>
			</div>
			<div className="attendance" role="group" aria-label={`Статус: ${name}`}>
				<button
					type="button"
					className={toggleClass(status === "present", "present")}
					aria-pressed={status === "present"}
					onClick={() => onStatus(status === "present" ? null : "present")}
				>
					Пришёл
				</button>
				<button
					type="button"
					className={toggleClass(status === "absent", "absent")}
					aria-pressed={status === "absent"}
					onClick={() => onStatus(status === "absent" ? null : "absent")}
				>
					Не пришёл
				</button>
				<button
					type="button"
					className={toggleClass(status === "sick", "sick")}
					aria-pressed={status === "sick"}
					onClick={() => onStatus(status === "sick" ? null : "sick")}
				>
					Болел
				</button>
			</div>
		</li>
	);
};

export default AttendanceMemberRow;