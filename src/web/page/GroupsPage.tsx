import React, {FC, KeyboardEvent, useCallback, useEffect, useMemo, useState} from "react";
import {useNavigate, useSearchParams} from "react-router-dom";
import AcademyPortalService from "../../api/AcademyPortalService";
import {SPECIALIZATIONS_SEARCH_Q_MAX_LEN} from "../../api/constants/specializationFieldLimits";
import SpecializationV1Response from "../../api/models/specialization/SpecializationV1Response";
import {searchSpecializationsV1Page} from "../../api/util/searchSpecializationsV1Page";
import SearchListComboboxField from "../component/common/search_list_combobox/SearchListComboboxField";
import {useGlobalDispatch, useGlobalSelector} from "../../data/state/store";
import {createGroup, fetchGroups} from "../../data/state/group/GroupReducer";
import GroupV1Response from "../../api/models/group/GroupV1Response";
import PostGroupV1Request from "../../api/models/group/PostGroupV1Request";
import {GROUPS_SEARCH_Q_MAX_LEN, trimToMax} from "../../api/constants/groupFieldLimits";
import {FORM_CHECK_BANNER} from "../component/common/design_form/formContract";
import GroupCreateModal from "../component/group/GroupCreateModal";
import {GroupCoachRowErrors, GroupFormFieldErrors} from "../component/group/groupFormTypes";
import {formatNoteCell} from "../util/athleteDisplay";
import {
	formatGroupCoachesNames,
	formatGroupMetaLine,
	formatMembersCount,
	formatScheduleSummaryCell,
	groupActivityStatusLabel,
	groupInitials
} from "../util/groupDisplay";
import {logoutUser} from "../../data/state/user/UserTokenReducer";

const SEARCH_DEBOUNCE_MS = 300;
const GROUP_NAME_CONFLICT_BANNER = "Группа с таким названием уже есть";
const GROUP_NAME_CONFLICT_FIELD = "Группа с таким названием уже существует";

const GroupsPage: FC = () => {
	const dispatch = useGlobalDispatch();
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const coachIdParam = searchParams.get("coach_id");
	const hallIdParam = searchParams.get("hall_id");
	const coachIdFilter =
		coachIdParam && Number.isSafeInteger(Number(coachIdParam)) ? Number(coachIdParam) : undefined;
	const hallIdFilter =
		hallIdParam && Number.isSafeInteger(Number(hallIdParam)) ? Number(hallIdParam) : undefined;
	const {list, total, limit, offset, listLoading, listErrorKind, createLoading} = useGlobalSelector(
		state => state.groupReducer
	);

	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [specializationFilter, setSpecializationFilter] = useState("");
	const [specializationFilterLabel, setSpecializationFilterLabel] = useState<string | undefined>();
	const specializationIdFilter =
		specializationFilter && Number.isSafeInteger(Number(specializationFilter))
			? Number(specializationFilter)
			: undefined;
	const [modalOpen, setModalOpen] = useState(false);
	const [createBanner, setCreateBanner] = useState<string | null>(null);
	const [createFieldErrors, setCreateFieldErrors] = useState<GroupFormFieldErrors | undefined>();
	const [createCoachRowErrors, setCreateCoachRowErrors] = useState<GroupCoachRowErrors | undefined>();

	useEffect(() => {
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [searchInput]);

	const loadList = useCallback(
		(q: string, nextOffset: number) => {
			void dispatch(
				fetchGroups({
					q,
					offset: nextOffset,
					coach_id: coachIdFilter,
					hall_id: hallIdFilter,
					specialization_id: specializationIdFilter
				})
			);
		},
		[dispatch, coachIdFilter, hallIdFilter, specializationIdFilter]
	);

	useEffect(() => {
		loadList(debouncedQ, 0);
	}, [debouncedQ, loadList, coachIdFilter, hallIdFilter, specializationIdFilter]);

	useEffect(() => {
		if (listErrorKind === "unauthorized") {
			void dispatch(logoutUser());
		}
	}, [listErrorKind, dispatch]);

	useEffect(() => {
		if (searchParams.get("modal") === "open" || searchParams.get("create") === "1") {
			setCreateBanner(null);
			setCreateFieldErrors(undefined);
			setModalOpen(true);
			if (searchParams.get("create") === "1") {
				const next = new URLSearchParams(searchParams);
				next.delete("create");
				setSearchParams(next, {replace: true});
			}
		}
	}, [searchParams, setSearchParams]);

	const openModal = () => {
		setCreateBanner(null);
		setCreateFieldErrors(undefined);
		setCreateCoachRowErrors(undefined);
		setModalOpen(true);
	};

	const closeModal = () => {
		if (createLoading) return;
		setModalOpen(false);
		setCreateBanner(null);
		setCreateFieldErrors(undefined);
		setCreateCoachRowErrors(undefined);
		if (searchParams.get("modal") === "open") {
			const next = new URLSearchParams(searchParams);
			next.delete("modal");
			setSearchParams(next, {replace: true});
		}
	};

	const handleCreate = async (body: PostGroupV1Request) => {
		setCreateBanner(null);
		setCreateFieldErrors(undefined);
		setCreateCoachRowErrors(undefined);
		try {
			await dispatch(createGroup(body)).unwrap();
			setModalOpen(false);
			if (debouncedQ !== "" || offset !== 0) {
				loadList(debouncedQ, offset);
			}
		} catch (error) {
			const failure = error as {kind?: string};
			if (failure.kind === "conflict") {
				setCreateBanner(GROUP_NAME_CONFLICT_BANNER);
				setCreateFieldErrors({name: GROUP_NAME_CONFLICT_FIELD});
				return;
			}
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "request") {
				setCreateBanner(FORM_CHECK_BANNER);
				setCreateCoachRowErrors({0: "Выберите активного тренера"});
				setCreateFieldErrors({hall_id: "Выберите активный зал"});
				return;
			}
			setCreateBanner("Не удалось сохранить. Проверьте сеть и повторите попытку.");
		}
	};

	const showEmptyList = !listLoading && listErrorKind === undefined && list.length === 0;
	const showUnavailable = listErrorKind !== undefined && list.length === 0;
	const emptyRowMessage =
		debouncedQ !== "" || specializationFilter !== ""
			? "По запросу групп не найдено"
			: "Пока нет групп";

	const listAlert = useMemo(() => {
		if (listErrorKind === "forbidden") {
			return "Доступ только для администратора клуба.";
		}
		if (listErrorKind === "service" || listErrorKind === "request") {
			return "Не удалось загрузить список. Проверьте подключение и попробуйте снова.";
		}
		return null;
	}, [listErrorKind]);

	const openGroup = (group: GroupV1Response) => {
		navigate(`/groups/${group.id}`);
	};

	const onRowKey = (event: KeyboardEvent<HTMLTableRowElement>, group: GroupV1Response) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			openGroup(group);
		}
	};

	const fetchSpecializations = useCallback(async (q: string, offset: number) => {
		const page = await searchSpecializationsV1Page(AcademyPortalService.getInstance(), {q, offset});
		return {items: page.specializations, total: page.total};
	}, []);

	const canPageBack = offset > 0;
	const canPageForward = offset + limit < total;

	return (
		<>
			<header className="page-head">
				<div>
					<h1>Группы</h1>
					<p className="page-head__sub">Состав, тренеры, зал и лимит участников</p>
				</div>
				<div className="page-head__actions">
					<button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={openModal}>
						＋ Создать группу
					</button>
				</div>
			</header>

			<div className="groups-toolbar data-table-toolbar">
				<label className="academy-field academy-field--search">
					<span className="academy-field__label">Поиск</span>
					<input
						className="academy-field__control academy-field__control--toolbar"
						type="search"
						name="groups_search"
						autoComplete="off"
						maxLength={GROUPS_SEARCH_Q_MAX_LEN}
						value={searchInput}
						placeholder="Название, направление, ФИО тренера"
						aria-label="Поиск: название, направление, ФИО тренера"
						onChange={event => setSearchInput(trimToMax(event.target.value, GROUPS_SEARCH_Q_MAX_LEN))}
					/>
				</label>
				<SearchListComboboxField<SpecializationV1Response>
					id="groups-specialization-filter"
					name="specialization_id"
					label="Направление"
					value={specializationFilter}
					allowClear
					clearOptionLabel="Все направления"
					placeholder="Все направления"
					searchMaxLength={SPECIALIZATIONS_SEARCH_Q_MAX_LEN}
					listboxAriaLabel="Фильтр по направлению"
					emptySearchMessage="Направление не найдено"
					emptyListMessage="Введите запрос"
					fieldClassName="academy-field--specialization-filter"
					controlClassName="academy-field__control--toolbar"
					fetchPage={fetchSpecializations}
					getItemId={spec => spec.id}
					getItemLabel={spec => spec.name}
					getLabelForValue={id => (id === specializationFilter ? specializationFilterLabel : undefined)}
					onChange={(id, item) => {
						setSpecializationFilter(id);
						setSpecializationFilterLabel(id ? item?.name : undefined);
					}}
				/>
			</div>

			{listAlert ? (
				<p className="academy-alert academy-alert--error" role="alert">
					{listAlert}{" "}
					{listErrorKind !== "forbidden" ? (
						<button type="button" className="btn btn--link" onClick={() => loadList(debouncedQ, offset)}>
							Повторить
						</button>
					) : null}
				</p>
			) : null}

			<div
				className={[
					"data-table-wrap",
					"data-table-wrap--stacked",
					listLoading ? "data-table-wrap--loading" : ""
				].filter(Boolean).join(" ")}
			>
				{listLoading ? (
					<div className="data-table__loading" role="status" aria-live="polite">
						<div className="data-table__spinner" aria-hidden="true"/>
						<p className="data-table__loading-text">Загрузка списка…</p>
					</div>
				) : null}
				<table className="data-table groups-list-table">
					<thead>
						<tr>
							<th scope="col">Группа</th>
							<th scope="col">Тренер</th>
							<th scope="col">Зал</th>
							<th scope="col">Участники</th>
							<th scope="col">Расписание</th>
							<th scope="col">Примечание</th>
						</tr>
					</thead>
					<tbody>
						{listLoading ? (
							<tr className="data-table__skeleton">
								<td colSpan={6}>
									<span className="data-table__skeleton-bar data-table__skeleton-bar--short"/>
								</td>
							</tr>
						) : null}
						{!listLoading && showEmptyList ? (
							<tr className="data-table__empty">
								<td colSpan={6}>{emptyRowMessage}</td>
							</tr>
						) : null}
						{!listLoading && showUnavailable && !showEmptyList ? (
							<tr className="data-table__empty">
								<td colSpan={6}>Данные недоступны</td>
							</tr>
						) : null}
						{!listLoading
							? list.map(group => {
								const status = groupActivityStatusLabel(group.activity_status);
								const coachLine = formatGroupCoachesNames(group.coaches);
								const meta = formatGroupMetaLine(group);
								return (
									<tr
										key={group.id}
										className="data-table__row--interactive"
										tabIndex={0}
										role="link"
										aria-label={`Открыть карточку: ${group.name}`}
										onClick={() => openGroup(group)}
										onKeyDown={event => onRowKey(event, group)}
									>
										<td className="data-table__cell-primary">
											<div className="data-table__person">
												<span className="data-table__mini-avatar" aria-hidden="true">
													{groupInitials(group.name)}
												</span>
												<span className="data-table__person-main">
													<span className="data-table__person-line">
														{group.name}{" "}
														<span
															className={`data-table__status data-table__status--${
																status.active ? "active" : "inactive"
															}`}
														>
															{status.text}
														</span>
													</span>
													<span className="data-table__meta">{meta || "—"}</span>
												</span>
											</div>
										</td>
										<td data-label="Тренер">
											<span className="groups-list-table__coaches" title={coachLine}>
												{coachLine}
											</span>
										</td>
										<td data-label="Зал">
											<span className="groups-list-table__hall">
												<span>{group.hall.name}</span>
												<span className="data-table__meta">
													{group.hall.branch_name?.trim() || "—"}
												</span>
											</span>
										</td>
										<td className="groups-list-table__members" data-label="Участники">
											{formatMembersCount(group.members_count)}
										</td>
										<td className="groups-list-table__schedule" data-label="Расписание">
											{formatScheduleSummaryCell(group.schedule_summary)}
										</td>
										<td className="data-table__note" data-label="Примечание">
											{formatNoteCell(group.note)}
										</td>
									</tr>
								);
							})
							: null}
					</tbody>
				</table>
			</div>

			{total > limit ? (
				<div className="data-table-toolbar" style={{marginTop: 14}}>
					<button
						type="button"
						className="btn btn--small"
						disabled={!canPageBack || listLoading}
						onClick={() => loadList(debouncedQ, Math.max(0, offset - limit))}
					>
						Назад
					</button>
					<span style={{color: "var(--muted)", fontSize: 12}}>
						{offset + 1}–{Math.min(offset + limit, total)} из {total}
					</span>
					<button
						type="button"
						className="btn btn--small"
						disabled={!canPageForward || listLoading}
						onClick={() => loadList(debouncedQ, offset + limit)}
					>
						Вперёд
					</button>
				</div>
			) : null}

			<GroupCreateModal
				open={modalOpen}
				submitting={createLoading}
				bannerError={createBanner}
				serverFieldErrors={createFieldErrors}
				serverCoachRowErrors={createCoachRowErrors}
				onClose={closeModal}
				onSubmit={body => void handleCreate(body)}
				onClearServerErrors={() => {
					setCreateBanner(null);
					setCreateFieldErrors(undefined);
					setCreateCoachRowErrors(undefined);
				}}
			/>
		</>
	);
};

export default GroupsPage;