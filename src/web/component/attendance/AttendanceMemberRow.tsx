import React, {FC} from "react";
import AthletePaymentAlertV1 from "../../../api/models/attendance/AthletePaymentAlertV1";
import AttendanceWarningV1 from "../../../api/models/attendance/AttendanceWarningV1";
import GroupMemberV1Response from "../../../api/models/group/GroupMemberV1Response";
import {activityStatusLabel, formatAgeRu, formatPersonName} from "../../util/athleteDisplay";
import {
	attendanceRowWalletWarningClass,
	paymentAlertWalletBadge
} from "../../util/walletAttendanceDisplay";

export type AttendanceStatus = "present" | "absent" | "sick";

export type AttendanceMemberRowProps = {
	member: GroupMemberV1Response;
	status: AttendanceStatus | null;
	paymentAlert?: AthletePaymentAlertV1;
	walletWarning?: AttendanceWarningV1;
	onStatus: (status: AttendanceStatus) => void;
};

const TOGGLES: {status: AttendanceStatus; label: string; classSuffix: string}[] = [
	{status: "present", label: "Пришёл", classSuffix: "present"},
	{status: "absent", label: "Не пришёл", classSuffix: "absent"},
	{status: "sick", label: "Болел", classSuffix: "sick"}
];

const AttendanceMemberRow: FC<AttendanceMemberRowProps> = ({
	member,
	status,
	paymentAlert,
	walletWarning,
	onStatus
}) => {
	const name = formatPersonName(member.first_name, member.last_name, member.patronymic);
	const athleteStatus = activityStatusLabel(member.activity_status);
	const inactive = !athleteStatus.active;
	const ageLabel = formatAgeRu(member.birth_date);
	const metaLine = inactive
		? `${ageLabel} · статусы доступны администратору`
		: ageLabel;

	const walletBadge = paymentAlert ? paymentAlertWalletBadge(paymentAlert) : null;

	const rowClass = attendanceRowWalletWarningClass(walletWarning);

	return (
		<li className={rowClass}>
			<div className="attendance-row__person">
				<p className="attendance-row__name-line">
					<span className="attendance-row__name-text" title={name}>
						{name}
					</span>
					{inactive ? (
						<span className="data-table__status data-table__status--inactive">{athleteStatus.text}</span>
					) : null}
					{walletBadge ? (
						<span className={walletBadge.className} title={walletBadge.title}>
							{walletBadge.label}
						</span>
					) : null}
				</p>
				<p
					className={
						walletWarning
							? "attendance-row__meta attendance-wallet-warning"
							: "attendance-row__meta"
					}
					{...(walletWarning ? {"data-warning": walletWarning.code} : {})}
				>
					{walletWarning
						? walletWarning.message
						: walletBadge && paymentAlert?.detail
							? paymentAlert.detail
							: metaLine}
					{!walletWarning && paymentAlert?.detail && !walletBadge ? (
						<>
							<br />
							<span className="attendance-row__payment-detail">{paymentAlert.detail}</span>
						</>
					) : null}
				</p>
			</div>
			<div className="attendance" role="group" aria-label={`Статус: ${name}`}>
				{TOGGLES.map(toggle => {
					const selected = status === toggle.status;
					return (
						<button
							key={toggle.status}
							type="button"
							className={[
								"attendance-toggle",
								`attendance-toggle--${toggle.classSuffix}`,
								selected ? "is-selected" : ""
							].filter(Boolean).join(" ")}
							aria-pressed={selected}
							data-status={toggle.status}
							onClick={() => onStatus(toggle.status)}
						>
							{toggle.label}
						</button>
					);
				})}
			</div>
		</li>
	);
};

export default AttendanceMemberRow;