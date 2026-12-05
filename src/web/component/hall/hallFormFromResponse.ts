import HallV1Response from "../../../api/models/hall/HallV1Response";
import {HallFormValues} from "./hallFormTypes";

export const hallResponseToFormValues = (hall: HallV1Response): HallFormValues => ({
	name: hall.name,
	subtitle: hall.subtitle?.trim() ?? "",
	note: hall.note?.trim() ?? ""
});

export const isHallFormDirty = (current: HallFormValues, baseline: HallFormValues): boolean =>
	current.name !== baseline.name ||
	current.subtitle !== baseline.subtitle ||
	current.note !== baseline.note;