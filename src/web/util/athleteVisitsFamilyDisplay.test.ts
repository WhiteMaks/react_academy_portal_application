import {sessionDebitNoteContent, familyMemberCountLabel} from "./athleteVisitsFamilyDisplay";

describe("familyMemberCountLabel", () => {
	it("pluralizes participants", () => {
		expect(familyMemberCountLabel(1)).toBe("1 участник");
		expect(familyMemberCountLabel(3)).toBe("3 участника");
		expect(familyMemberCountLabel(5)).toBe("5 участников");
	});
});

describe("sessionDebitNoteContent", () => {
	it("splits group and charged athlete", () => {
		expect(
			sessionDebitNoteContent({
				occurred_at: "2026-11-26T10:00:00Z",
				type: "session_debit",
				session_date: "2026-11-26",
				group_name: "Кикбоксинг · дети",
				charge_athlete_full_name: "Максим Петров"
			})
		).toEqual({
			group: "Кикбоксинг · дети",
			participant: "Максим Петров"
		});
	});
});