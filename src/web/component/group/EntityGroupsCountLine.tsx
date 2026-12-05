import React, {FC, useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {fetchGroupTotal} from "../../../api/util/fetchGroupTotal";
import {buildGroupsListHref, formatGroupsCountLabel, GROUPS_NONE_LABEL} from "../../util/groupCountsDisplay";

export type EntityGroupsCountLineProps = {
	coachId?: number;
	hallId?: number;
	className?: string;
};

const EntityGroupsCountLine: FC<EntityGroupsCountLineProps> = ({coachId, hallId, className}) => {
	const [count, setCount] = useState<number | null>(null);

	useEffect(() => {
		let cancelled = false;
		setCount(null);
		const filter = coachId !== undefined ? {coach_id: coachId} : hallId !== undefined ? {hall_id: hallId} : {};
		if (coachId === undefined && hallId === undefined) return;
		void fetchGroupTotal(filter)
			.then(total => {
				if (!cancelled) setCount(total);
			})
			.catch(() => {
				if (!cancelled) setCount(0);
			});
		return () => {
			cancelled = true;
		};
	}, [coachId, hallId]);

	if (count === null) {
		return (
			<p className={className ?? "entity-groups-count"}>
				Группы: …
			</p>
		);
	}

	const label = formatGroupsCountLabel(count);
	const href = buildGroupsListHref({coach_id: coachId, hall_id: hallId});

	return (
		<p className={className ?? "entity-groups-count"}>
			Группы:{" "}
			{count > 0 ? (
				<Link className="btn btn--link entity-groups-count__link" to={href}>
					{label}
				</Link>
			) : (
				<span>{GROUPS_NONE_LABEL}</span>
			)}
		</p>
	);
};

export default EntityGroupsCountLine;