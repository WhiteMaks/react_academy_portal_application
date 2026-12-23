import {ApiFailure} from "../../../api/ApiError";

const LINK_SELF_RU = "Нельзя связать спортсмена с самим собой";
const LINK_INACTIVE_RU = "Связать можно только активного спортсмена";
const LINK_ALREADY_RU = "Эти спортсмены уже связаны";
const LINK_GENERIC_RU = "Не удалось добавить связь. Проверьте данные и попробуйте снова.";
const LINK_NETWORK_RU = "Не удалось добавить связь. Проверьте сеть и попробуйте снова.";
const UNLINK_NOT_FOUND_RU = "Связь уже снята или не найдена";
const UNLINK_NETWORK_RU = "Не удалось удалить связь. Проверьте сеть и попробуйте снова.";

export const linkedAthleteLinkErrorMessage = (failure: ApiFailure): string => {
	const msg = failure.message?.toLowerCase() ?? "";
	if (msg.includes("cannot link athlete to self")) return LINK_SELF_RU;
	if (msg.includes("linked athlete must be active")) return LINK_INACTIVE_RU;
	if (msg.includes("already linked") || failure.kind === "conflict") return LINK_ALREADY_RU;
	if (failure.kind === "request") return LINK_GENERIC_RU;
	if (failure.kind === "forbidden") return "Доступ только для администратора клуба.";
	return LINK_NETWORK_RU;
};

export const linkedAthleteUnlinkErrorMessage = (failure: ApiFailure): string => {
	const msg = failure.message?.toLowerCase() ?? "";
	if (msg.includes("linked peer not found") || failure.kind === "notFound") return UNLINK_NOT_FOUND_RU;
	if (failure.kind === "forbidden") return "Доступ только для администратора клуба.";
	return UNLINK_NETWORK_RU;
};