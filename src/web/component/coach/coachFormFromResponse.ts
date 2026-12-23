import CoachV1Response from "../../../api/models/coach/CoachV1Response";
import {isKyokushinQualificationCode} from "../../../api/constants/kyokushinQualifications";
import {formatDateRu} from "../../util/athleteDisplay";
import {formatPhoneForForm} from "../../util/phoneInput";
import {CoachFormValues} from "./coachFormTypes";

const idsEqual = (a: number[], b: number[]): boolean =>
	a.length === b.length && a.every((id, index) => id === b[index]);

export const coachResponseToFormValues = (detail: CoachV1Response): CoachFormValues => ({
	last_name: detail.last_name,
	first_name: detail.first_name,
	patronymic: detail.patronymic?.trim() ?? "",
	birth_date: formatDateRu(detail.birth_date),
	phone: formatPhoneForForm(detail.phone),
	kyokushinQualificationCode:
		detail.kyokushin_qualification_code &&
		isKyokushinQualificationCode(detail.kyokushin_qualification_code.trim())
			? detail.kyokushin_qualification_code.trim()
			: "",
	specialization_ids: [...detail.specialization_ids],
	note: detail.note?.trim() ?? ""
});

export const isCoachFormDirty = (form: CoachFormValues, baseline: CoachFormValues): boolean =>
	form.last_name !== baseline.last_name ||
	form.first_name !== baseline.first_name ||
	form.patronymic !== baseline.patronymic ||
	form.birth_date !== baseline.birth_date ||
	form.phone !== baseline.phone ||
	form.kyokushinQualificationCode !== baseline.kyokushinQualificationCode ||
	!idsEqual(form.specialization_ids, baseline.specialization_ids) ||
	form.note !== baseline.note;