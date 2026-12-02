import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {useGlobalDispatch, useGlobalSelector} from "../../data/state/store";
import {
	createSpecialization,
	fetchSpecializations,
	updateSpecialization
} from "../../data/state/specialization/SpecializationReducer";
import PostSpecializationV1Request from "../../api/models/specialization/PostSpecializationV1Request";
import PutSpecializationV1Request from "../../api/models/specialization/PutSpecializationV1Request";
import SpecializationV1Response from "../../api/models/specialization/SpecializationV1Response";
import {
	SPECIALIZATIONS_SEARCH_Q_MAX_LEN,
	trimToMax
} from "../../api/constants/specializationFieldLimits";
import {FORM_CHECK_BANNER} from "../component/common/design_form/formContract";
import SpecializationCreateModal from "../component/specialization/SpecializationCreateModal";
import SpecializationEditModal from "../component/specialization/SpecializationEditModal";
import {SpecializationFormFieldErrors} from "../component/specialization/specializationFormTypes";
import {logoutUser} from "../../data/state/user/UserTokenReducer";
import {
	formatSpecializationCount,
	specializationIsArchived,
	specializationStatusBadgeKind,
	specializationStatusText
} from "../util/specializationDisplay";

const SEARCH_DEBOUNCE_MS = 300;
const NAME_CONFLICT_FIELD = "Такое название уже есть";

const SpecializationsPage: FC = () => {
	const dispatch = useGlobalDispatch();
	const [searchParams, setSearchParams] = useSearchParams();
	const {list, total, limit, offset, listLoading, listErrorKind, createLoading, updateLoading} =
		useGlobalSelector(state => state.specializationReducer);

	const [searchInput, setSearchInput] = useState("");
	const [debouncedQ, setDebouncedQ] = useState("");
	const [createOpen, setCreateOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [editTarget, setEditTarget] = useState<SpecializationV1Response | null>(null);
	const [createBanner, setCreateBanner] = useState<string | null>(null);
	const [createFieldErrors, setCreateFieldErrors] = useState<SpecializationFormFieldErrors | undefined>();
	const [editBanner, setEditBanner] = useState<string | null>(null);
	const [editFieldErrors, setEditFieldErrors] = useState<SpecializationFormFieldErrors | undefined>();

	useEffect(() => {
		const handle = window.setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [searchInput]);

	const loadList = useCallback(
		(q: string, nextOffset: number) => {
			void dispatch(fetchSpecializations({q, offset: nextOffset, include_archived: true}));
		},
		[dispatch]
	);

	useEffect(() => {
		loadList(debouncedQ, 0);
	}, [debouncedQ, loadList]);

	useEffect(() => {
		if (listErrorKind === "unauthorized") {
			void dispatch(logoutUser());
		}
	}, [listErrorKind, dispatch]);

	useEffect(() => {
		if (searchParams.get("modal") === "create") {
			setCreateOpen(true);
			const next = new URLSearchParams(searchParams);
			next.delete("modal");
			setSearchParams(next, {replace: true});
		}
	}, [searchParams, setSearchParams]);

	const isCatalogEmpty = !listLoading && listErrorKind === undefined && total === 0 && debouncedQ === "";
	const pageSub = isCatalogEmpty
		? "Сначала добавьте хотя бы одно направление — иначе создание групп недоступно."
		: "Единый справочник направлений клуба для групп и тренеров.";

	const showEmptyList = !listLoading && listErrorKind === undefined && list.length === 0;
	const emptyRowMessage =
		debouncedQ !== "" && showEmptyList
			? "По запросу специализаций не найдено"
			: "Справочник пуст. Добавьте первую специализацию.";

	const listAlert = useMemo(() => {
		if (listErrorKind === "forbidden") {
			return "Доступ только для администратора клуба.";
		}
		if (listErrorKind === "service" || listErrorKind === "request") {
			return "Не удалось загрузить список. Проверьте подключение и попробуйте снова.";
		}
		return null;
	}, [listErrorKind]);

	const openCreate = () => {
		setCreateBanner(null);
		setCreateFieldErrors(undefined);
		setCreateOpen(true);
	};

	const closeCreate = () => {
		if (createLoading) return;
		setCreateOpen(false);
		setCreateBanner(null);
		setCreateFieldErrors(undefined);
	};

	const openEdit = (spec: SpecializationV1Response) => {
		setEditTarget(spec);
		setEditBanner(null);
		setEditFieldErrors(undefined);
		setEditOpen(true);
	};

	const closeEdit = () => {
		if (updateLoading) return;
		setEditOpen(false);
		setEditTarget(null);
		setEditBanner(null);
		setEditFieldErrors(undefined);
	};

	const handleCreate = async (body: PostSpecializationV1Request) => {
		setCreateBanner(null);
		setCreateFieldErrors(undefined);
		try {
			await dispatch(createSpecialization(body)).unwrap();
			setCreateOpen(false);
			loadList(debouncedQ, offset);
		} catch (error) {
			const failure = error as {kind?: string};
			if (failure.kind === "conflict") {
				setCreateFieldErrors({name: NAME_CONFLICT_FIELD});
				return;
			}
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "request") {
				setCreateBanner(FORM_CHECK_BANNER);
				return;
			}
			setCreateBanner("Не удалось сохранить. Проверьте сеть и повторите попытку.");
		}
	};

	const handleSaveEdit = async (body: PutSpecializationV1Request) => {
		if (!editTarget) return;
		setEditBanner(null);
		setEditFieldErrors(undefined);
		try {
			await dispatch(updateSpecialization({id: String(editTarget.id), body})).unwrap();
			setEditOpen(false);
			setEditTarget(null);
			loadList(debouncedQ, offset);
		} catch (error) {
			const failure = error as {kind?: string};
			if (failure.kind === "conflict") {
				setEditFieldErrors({name: NAME_CONFLICT_FIELD});
				return;
			}
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			if (failure.kind === "request") {
				setEditBanner(FORM_CHECK_BANNER);
				return;
			}
			setEditBanner("Не удалось сохранить. Проверьте сеть и повторите попытку.");
		}
	};

	const handleArchiveToggle = async (archive: boolean) => {
		if (!editTarget) return;
		setEditBanner(null);
		try {
			const body: PutSpecializationV1Request = {
				name: editTarget.name,
				activity_status: editTarget.activity_status,
				archive
			};
			await dispatch(updateSpecialization({id: String(editTarget.id), body})).unwrap();
			setEditOpen(false);
			setEditTarget(null);
			loadList(debouncedQ, offset);
		} catch (error) {
			const failure = error as {kind?: string};
			if (failure.kind === "unauthorized") {
				void dispatch(logoutUser());
				return;
			}
			setEditBanner("Не удалось обновить архив. Проверьте сеть и повторите попытку.");
		}
	};

	const canPageBack = offset > 0;
	const canPageForward = offset + limit < total;

	return (
		<>
			<header className="page-head">
				<div>
					<p className="page-head__eyebrow">Справочники</p>
					<h1>Специализации</h1>
					<p className="page-head__sub">{pageSub}</p>
				</div>
				<div className="page-head__actions">
					<button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={openCreate}>
						＋ Добавить специализацию
					</button>
				</div>
			</header>

			<div className="data-table-toolbar specializations-toolbar">
				<label className="academy-field">
					<span className="academy-field__label">Поиск</span>
					<input
						className="academy-field__control academy-field__control--toolbar"
						type="search"
						name="q"
						maxLength={SPECIALIZATIONS_SEARCH_Q_MAX_LEN}
						value={searchInput}
						placeholder="Поиск по названию…"
						aria-label="Поиск по названию"
						onChange={event =>
							setSearchInput(trimToMax(event.target.value, SPECIALIZATIONS_SEARCH_Q_MAX_LEN))
						}
					/>
				</label>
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
				<table className="data-table specializations-list-table">
					<thead>
						<tr>
							<th scope="col">Название</th>
							<th scope="col">Статус</th>
							<th scope="col">Группы</th>
							<th scope="col">Тренеры</th>
							<th scope="col">Действия</th>
						</tr>
					</thead>
					<tbody>
						{listLoading ? (
							<tr className="data-table__skeleton">
								<td colSpan={5}>
									<span className="data-table__skeleton-bar data-table__skeleton-bar--short"/>
								</td>
							</tr>
						) : null}
						{!listLoading && showEmptyList ? (
							<tr className="data-table__empty">
								<td colSpan={5}>{emptyRowMessage}</td>
							</tr>
						) : null}
						{!listLoading
							? list.map(spec => {
								const archived = specializationIsArchived(spec);
								const badgeKind = specializationStatusBadgeKind(spec);
								const statusText = specializationStatusText(spec);
								return (
									<tr key={spec.id} className={archived ? "data-table__row--archived" : undefined}>
										<td className="data-table__cell-primary" data-label="Название">
											<span className="data-table__person-line">
												{spec.name}{" "}
												<span className={`data-table__status data-table__status--${badgeKind}`}>
													{statusText}
												</span>
											</span>
										</td>
										<td data-label="Статус">{statusText}</td>
										<td
											className="data-table__count"
											data-label="Группы"
											title={
												(spec.groups_count ?? 0) > 0
													? "Связанные группы не блокируют архив"
													: undefined
											}
										>
											{formatSpecializationCount(spec.groups_count)}
										</td>
										<td className="data-table__count" data-label="Тренеры">
											{formatSpecializationCount(spec.coaches_count)}
										</td>
										<td className="specializations-list-table__actions" data-label="Действия">
											<button type="button" className="btn btn--link" onClick={() => openEdit(spec)}>
												Изменить
											</button>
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

			<SpecializationCreateModal
				open={createOpen}
				submitting={createLoading}
				bannerError={createBanner}
				serverFieldErrors={createFieldErrors}
				onClose={closeCreate}
				onSubmit={body => void handleCreate(body)}
				onClearServerErrors={() => {
					setCreateBanner(null);
					setCreateFieldErrors(undefined);
				}}
			/>
			<SpecializationEditModal
				open={editOpen}
				submitting={updateLoading}
				target={editTarget}
				bannerError={editBanner}
				serverFieldErrors={editFieldErrors}
				onClose={closeEdit}
				onSave={body => void handleSaveEdit(body)}
				onArchiveToggle={archive => void handleArchiveToggle(archive)}
				onClearServerErrors={() => {
					setEditBanner(null);
					setEditFieldErrors(undefined);
				}}
			/>
		</>
	);
};

export default SpecializationsPage;