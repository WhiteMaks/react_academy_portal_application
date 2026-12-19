import {GroupCoachRowErrors, GroupFormField, GroupFormFieldErrors, GroupFormValues} from "./groupFormTypes";

export const updateGroupFormValue = (
	form: GroupFormValues,
	key: keyof GroupFormValues,
	value: string
): GroupFormValues => ({...form, [key]: value});

export const updateGroupCoachIds = (form: GroupFormValues, coachIds: string[]): GroupFormValues => ({
	...form,
	coach_ids: coachIds
});

export const clearGroupFieldErrorsOnChange = (
	errors: GroupFormFieldErrors,
	key: keyof GroupFormValues
): GroupFormFieldErrors => {
	if (!(key in errors)) return errors;
	const next = {...errors};
	delete next[key as GroupFormField];
	return next;
};

export const clearCoachRowErrorOnChange = (
	errors: GroupCoachRowErrors,
	index: number
): GroupCoachRowErrors => {
	if (!(index in errors)) return errors;
	const next = {...errors};
	delete next[index];
	return next;
};

export const focusFirstGroupFormError = (
	container: HTMLElement | null | undefined,
	fieldErrors: GroupFormFieldErrors,
	coachRowErrors: GroupCoachRowErrors,
	focusOrder: readonly GroupFormField[]
): void => {
	const firstField = focusOrder.find(field => fieldErrors[field]);
	if (firstField) {
		window.requestAnimationFrame(() => {
			container?.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus();
		});
		return;
	}
	const rowIndexes = Object.keys(coachRowErrors)
		.map(key => Number(key))
		.filter(index => !Number.isNaN(index))
		.sort((a, b) => a - b);
	if (rowIndexes.length === 0) return;
	const targetIndex = rowIndexes[0];
	window.requestAnimationFrame(() => {
		const selects = container?.querySelectorAll<HTMLElement>('[name="coach_ids"]');
		selects?.[targetIndex]?.focus();
	});
};