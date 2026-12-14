import React, {FC} from "react";
import {Link} from "react-router-dom";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import {canMutateScheduleOccurrence, formatEventPopoverMeta} from "../../util/scheduleEventLogic";

export type ScheduleEventActionsProps = {
	event: ScheduleEventV1Response | null;
	onCancelOccurrence: () => void;
	onRestoreOccurrence: () => void;
	onEdit: () => void;
	onDelete: () => void;
	onClose: () => void;
};

const ScheduleEventActions: FC<ScheduleEventActionsProps> = ({
	event,
	onCancelOccurrence,
	onRestoreOccurrence,
	onEdit,
	onDelete,
	onClose
}) => {
	if (!event) return null;

	const cancelled = Boolean(event.cancelled);
	const canMutate = canMutateScheduleOccurrence(event);

	return (
		<div className="schedule-event-popover" id="schedule-event-actions" role="region" aria-label="Действия с событием">
			<p className="schedule-event__title">{event.group_name}</p>
			<p className="schedule-event__meta">
				{formatEventPopoverMeta(event)}
				{cancelled ? (
					<>
						{" · "}
						<span className="session-slot-status session-slot-status--cancelled">Отменено</span>
					</>
				) : null}
			</p>
			<div className="schedule-event-popover__actions">
				{!cancelled && canMutate ? (
					<button
						type="button"
						className="btn btn--small"
						id="scheduleOccurrenceCancel"
						aria-haspopup="dialog"
						onClick={onCancelOccurrence}
					>
						Отменить тренировку
					</button>
				) : null}
				{cancelled && canMutate ? (
					<button
						type="button"
						className="btn btn--small"
						id="scheduleOccurrenceRestore"
						aria-haspopup="dialog"
						onClick={onRestoreOccurrence}
					>
						Восстановить
					</button>
				) : null}
				<button type="button" className="btn btn--small" onClick={onEdit}>
					Изменить правило
				</button>
				<button type="button" className="btn btn--small" onClick={onDelete}>
					Удалить правило
				</button>
				<Link className="btn btn--small" to={`/groups/${event.group_id}`} onClick={onClose}>
					Открыть группу
				</Link>
			</div>
		</div>
	);
};

export default ScheduleEventActions;