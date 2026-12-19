import GroupTrainingSessionSlotV1 from "./GroupTrainingSessionSlotV1";

export default interface PostGroupTrainingSessionsCancelV1Request {
	slots: GroupTrainingSessionSlotV1[];
	reason?: string;
}