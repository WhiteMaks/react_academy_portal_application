import SpecializationV1Response from "./SpecializationV1Response";

export default interface GetSpecializationsV1Response {
	specializations: SpecializationV1Response[];
	total: number;
	limit: number;
	offset: number;
}