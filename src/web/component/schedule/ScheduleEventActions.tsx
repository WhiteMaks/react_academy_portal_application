import React, {FC} from "react";
import {Link} from "react-router-dom";
import ScheduleEventV1Response from "../../../api/models/schedule/ScheduleEventV1Response";
import {formatEventPopoverMeta} from "../../util/scheduleEventLogic";

export type ScheduleEventActionsProps = {
	event: ScheduleEventV1Response | null;
	onEdit: () => void;
	onDelete: () => void;
	onClose: () => void;
};

const ScheduleEventActions: FC<ScheduleEventActionsProps> = ({event, onEdit, onDelete, onClose}) => {
	if (!event) return null;

	return (
		<div className="schedule-event-popover" id="schedule-event-actions" role="region" aria-label="Действия с событием">
			<p className="schedule-event__title">{event.group_name}</p>
			<p className="schedule-event__meta">{formatEventPopoverMeta(event)}</p>
			<div className="schedule-event-popover__actions">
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