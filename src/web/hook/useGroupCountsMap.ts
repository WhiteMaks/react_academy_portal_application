import {useEffect, useState} from "react";
import {fetchGroupTotal} from "../../api/util/fetchGroupTotal";

export type GroupCountEntity = "coach" | "hall";

export function useGroupCountsMap(
	entity: GroupCountEntity,
	ids: number[]
): Record<number, number | undefined> {
	const [map, setMap] = useState<Record<number, number | undefined>>({});

	useEffect(() => {
		if (ids.length === 0) {
			setMap({});
			return;
		}
		let cancelled = false;
		const pending: Record<number, number | undefined> = {};
		ids.forEach(id => {
			pending[id] = undefined;
		});
		setMap(pending);

		void Promise.all(
			ids.map(async id => {
				try {
					const total = await fetchGroupTotal(
						entity === "coach" ? {coach_id: id} : {hall_id: id}
					);
					return {id, total};
				} catch {
					return {id, total: 0};
				}
			})
		).then(results => {
			if (cancelled) return;
			const next: Record<number, number> = {};
			results.forEach(row => {
				next[row.id] = row.total;
			});
			setMap(next);
		});

		return () => {
			cancelled = true;
		};
	}, [entity, ids]);

	return map;
}