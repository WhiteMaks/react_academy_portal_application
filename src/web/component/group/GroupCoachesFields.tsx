import React, {FC, useCallback, useMemo} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {COACHES_SEARCH_Q_MAX_LEN} from "../../../api/constants/coachFieldLimits";
import CoachV1Response from "../../../api/models/coach/CoachV1Response";
import {searchCoachesV1Page} from "../../../api/util/searchCoachesV1Page";
import SearchListComboboxField from "../common/search_list_combobox/SearchListComboboxField";
import {formatGroupCoachName} from "../../util/groupDisplay";

export type GroupCoachesFieldsProps = {
	idPrefix: string;
	mode: "create" | "detail";
	coachIds: string[];
	/** Уже назначенные тренеры (подписи и неактивные). */
	coachSeeds: CoachV1Response[];
	coachRowError: (index: number) => string | undefined;
	disabled?: boolean;
	blockInvalid?: boolean;
	onCoachIdsChange: (coachIds: string[]) => void;
};

const coachOptionLabel = (coach: CoachV1Response): string => {
	const name = formatGroupCoachName(coach.first_name, coach.last_name, coach.patronymic);
	return coach.activity_status === "inactive" ? `${name} — неактивен` : name;
};

const GroupCoachesFields: FC<GroupCoachesFieldsProps> = ({
	idPrefix,
	mode,
	coachIds,
	coachSeeds,
	coachRowError,
	disabled = false,
	blockInvalid = false,
	onCoachIdsChange
}) => {
	const fieldId = mode === "create" ? `${idPrefix}-coaches-create` : `${idPrefix}-coaches`;
	const labelId = `${fieldId}-label`;
	const hasRowErrors = coachIds.some((_, index) => Boolean(coachRowError(index)));

	const labelByCoachId = useMemo(() => {
		const map = new Map<string, string>();
		for (const coach of coachSeeds) {
			map.set(String(coach.id), coachOptionLabel(coach));
		}
		return map;
	}, [coachSeeds]);

	const getLabelForValue = useCallback(
		(id: string) => labelByCoachId.get(id),
		[labelByCoachId]
	);

	const fetchCoaches = useCallback(async (q: string, offset: number) => {
		const page = await searchCoachesV1Page(AcademyPortalService.getInstance(), {q, offset});
		return {items: page.coaches, total: page.total};
	}, []);

	const onRowChange = (index: number, coachId: string) => {
		const next = [...coachIds];
		next[index] = coachId;
		onCoachIdsChange(next);
	};

	const addRow = () => {
		onCoachIdsChange([...coachIds, ""]);
	};

	const removeRow = (index: number) => {
		if (coachIds.length <= 1) return;
		onCoachIdsChange(coachIds.filter((_, rowIndex) => rowIndex !== index));
	};

	return (
		<div
			className="academy-field academy-field--full group-coaches-fields"
			id={fieldId}
			aria-invalid={blockInvalid || hasRowErrors ? true : undefined}
		>
			<span className="academy-field__label academy-field__label--required" id={labelId}>
				Тренеры
			</span>
			{mode === "create" ? (
				<p className="academy-field__hint">
					Нужен минимум один активный тренер. Строки сверху вниз — порядок, в котором тренеры
					показываются в группе и расписании.
				</p>
			) : (
				<p className="academy-field__hint">
					Порядок строк сохраняется при сохранении — так тренеры отображаются в группе и расписании.
					Неактивный тренер, уже назначенный на группу, остаётся в списке, пока вы его не уберёте или не
					замените.
				</p>
			)}
			<div className="group-coaches-fields__list" role="group" aria-labelledby={labelId}>
				{coachIds.map((value, index) => {
					const rowError = coachRowError(index);
					const rowInputId = `${fieldId}-coach-${index}`;
					const rowLabelRequired = index === 0;
					return (
						<div key={`${fieldId}-row-${index}`} className="group-coach-row">
							<SearchListComboboxField
								id={rowInputId}
								name="coach_ids"
								fieldClassName="group-coach-row__field"
								label="Тренер"
								showRequiredIndicator={rowLabelRequired}
								required={rowLabelRequired}
								value={value}
								disabled={disabled}
								error={rowError}
								placeholder="ФИО тренера"
								searchMaxLength={COACHES_SEARCH_Q_MAX_LEN}
								listboxAriaLabel="Тренеры"
								emptySearchMessage="Тренер не найден"
								emptyListMessage="Введите запрос или прокрутите список"
								fetchPage={fetchCoaches}
								getItemId={coach => coach.id}
								getItemLabel={coachOptionLabel}
								getLabelForValue={getLabelForValue}
								onChange={coachId => onRowChange(index, coachId)}
							/>
							{coachIds.length > 1 ? (
								<button
									type="button"
									className="btn btn--link group-coach-row__remove"
									disabled={disabled}
									onClick={() => removeRow(index)}
								>
									Убрать
								</button>
							) : null}
						</div>
					);
				})}
			</div>
			<button type="button" className="btn btn--link group-coaches-fields__add" disabled={disabled} onClick={addRow}>
				Добавить ещё тренера
			</button>
		</div>
	);
};

export default GroupCoachesFields;