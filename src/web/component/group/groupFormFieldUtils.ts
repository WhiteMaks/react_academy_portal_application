import {GroupFormField, GroupFormFieldErrors, GroupFormValues} from "./groupFormTypes";

export const updateGroupFormValue = (
	form: GroupFormValues,
	key: keyof GroupFormValues,
	value: string
): GroupFormValues => ({...form, [key]: value});

export const clearGroupFieldErrorsOnChange = (
	errors: GroupFormFieldErrors,
	key: keyof GroupFormValues
): GroupFormFieldErrors => {
	if (!(key in errors)) return errors;
	const next = {...errors};
	delete next[key as GroupFormField];
	return next;
};