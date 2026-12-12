import React, {ChangeEvent, FC} from "react";
import CoachV1Response from "../../../api/models/coach/CoachV1Response";
import {formatGroupCoachName} from "../../util/groupDisplay";
export type GroupCoachesFieldsProps = {
	idPrefix: string;
	mode: "create" | "detail";
	coachIds: string[];
	coachOptions: CoachV1Response[];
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
	coachOptions,
	coachRowError,
	disabled = false,
	blockInvalid = false,
	onCoachIdsChange
}) => {
	const fieldId = mode === "create" ? `${idPrefix}-coaches-create` : `${idPrefix}-coaches`;
	const labelId = `${fieldId}-label`;
	const hasRowErrors = coachIds.some((_, index) => Boolean(coachRowError(index)));

	const onRowChange = (index: number, value: string) => {
		const next = [...coachIds];
		next[index] = value;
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
					const rowSelectId = `${fieldId}-coach-${index}`;
					const errorId = rowError ? `${rowSelectId}-error` : undefined;
					const rowLabelRequired = index === 0;
					return (
						<div key={`${fieldId}-row-${index}`} className="group-coach-row">
							<label className="academy-field group-coach-row__field" htmlFor={rowSelectId}>
								<span
									className={[
										"academy-field__label",
										rowLabelRequired ? "academy-field__label--required" : ""
									].filter(Boolean).join(" ")}
								>
									Тренер
								</span>
								<select
									className="academy-field__control"
									id={rowSelectId}
									name="coach_ids"
									required
									value={value}
									disabled={disabled}
									aria-invalid={rowError ? true : undefined}
									aria-describedby={errorId}
									onChange={(event: ChangeEvent<HTMLSelectElement>) => onRowChange(index, event.target.value)}
								>
									<option value="" disabled={!value}>
										Выберите тренера
									</option>
									{coachOptions.map(option => (
										<option
											key={option.id}
											value={String(option.id)}
											className={
												option.activity_status === "inactive" ? "group-coach-option--inactive" : undefined
											}
										>
											{coachOptionLabel(option)}
										</option>
									))}
								</select>
								{rowError ? (
									<p className="academy-field__error" id={errorId} role="alert">
										{rowError}
									</p>
								) : null}
							</label>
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