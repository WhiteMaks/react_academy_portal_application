import React, {ChangeEvent, FC, KeyboardEvent, useCallback, useEffect, useMemo, useState} from "react";
import {useNavigate, useSearchParams} from "react-router-dom";
import {useGlobalDispatch, useGlobalSelector} from "../../data/state/store";
import {
	AthletesTariffOverrideFilter,
	createAthlete,
	fetchAthletes
} from "../../data/state/athlete/AthleteReducer";
import AthleteV1Response from "../../api/models/athlete/AthleteV1Response";
import PostAthleteV1Request from "../../api/models/athlete/PostAthleteV1Request";
import {ATHLETES_SEARCH_Q_MAX_LEN, trimToMax} from "../../api/constants/athleteFieldLimits";
import {FORM_CHECK_BANNER} from "../component/common/design_form/formContract";
import AthleteCreateModal from "../component/athlete/AthleteCreateModal";
import AthleteTariffCell from "../component/athlete/AthleteTariffCell";
import KyokushinQualificationTableCell from "../component/common/belt_select/KyokushinQualificationTableCell";
import {
	activityStatusLabel,
	athleteInitials,
	formatAgeRu,
	formatDateRu,
	formatAthletePhoneDisplay,
	formatNoteCell,
	formatPersonName
} from "../util/athleteDisplay";
import {logoutUser} from "../../data/state/user/UserTokenReducer";

const SEARCH_DEBOUNCE_MS = 300;

const TARIFF_OVERRIDE_FILTER_VALUES: readonly AthletesTariffOverrideFilter[] = [
	"inherit_group",
	"custom",
	"multiplier",
	"exempt",
	"family"
];

const parseTariffOverrideParam = (raw: string | null): AthletesTariffOverrideFilter | "" => {
	if (raw && (TARIFF_OVERRIDE_FILTER_VALUES as readonly string[]).includes(raw)) {
		return raw as AthletesTariffOverrideFilter;
	}
	return "";
};

const parseOffsetParam = (raw: string | null): number => {
	if (!raw) return 0;
	const value = Number(raw);
	if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) return 0;
	return value;
};

type AthletesListQuery = {
	q: string;
	offset: number;
	tariff_override: AthletesTariffOverrideFilter | "";
};

const AthletesPage: FC = () => {
	const dispatch = useGlobalDispatch();
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const {
		list,
		total,
		limit,
		offset,
		listLoading,
		listErrorKind,
		createLoading
	} = useGlobalSelector(state => state.athleteReducer);

	const [searchInput, setSearchInput] = useState(() => searchParams.get("q") ?? "");
	const [listQuery, setListQuery] = useState<AthletesListQuery>(() => ({
		q: (searchParams.get("q") ?? "").trim(),
		offset: parseOffsetParam(searchParams.get("offset")),
		tariff_override: parseTariffOverrideParam(searchParams.get("tariff_override"))
	}));
	const [modalOpen, setModalOpen] = useState(false);
	const [createBanner, setCreateBanner] = useState<string | null>(null);

	useEffect(() => {
		const handle = window.setTimeout(() => {
			const trimmed = searchInput.trim();
			setListQuery(prev => (prev.q === trimmed ? prev : {...prev, q: trimmed, offset: 0}));
		}, SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(handle);
	}, [searchInput]);

	useEffect(() => {
		void dispatch(
			fetchAthletes({
				q: listQuery.q,
				offset: listQuery.offset,
				tariff_override: listQuery.tariff_override || undefined
			})
		);
	}, [dispatch, listQuery.q, listQuery.offset, listQuery.tariff_override]);

	useEffect(() => {
		setSearchParams(
			prev => {
				const next = new URLSearchParams(prev);
				if (listQuery.q) {
					next.set("q", listQuery.q);
				} else {
					next.delete("q");
				}
				if (listQuery.tariff_override) {
					next.set("tariff_override", listQuery.tariff_override);
				} else {
					next.delete("tariff_override");
				}
				if (listQuery.offset > 0) {
					next.set("offset", String(listQuery.offset));
				} else {
					next.delete("offset");
				}
				return next;
			},
			{replace: true}
		);
	}, [listQuery.q, listQuery.offset, listQuery.tariff_override, setSearchParams]);

	useEffect(() => {
		if (searchParams.get("modal") === "open" || searchParams.get("create") === "1") {
			setModalOpen(true);
			if (searchParams.get("create") === "1") {
				const next = new URLSearchParams(searchParams);
				next.delete("create");
				setSearchParams(next, {replace: true});
			}
		}
	}, [searchParams, setSearchParams]);

	const loadListAtOffset = useCallback((nextOffset: number) => {
		setListQuery(prev => ({...prev, offset: nextOffset}));
	}, []);

	useEffect(() => {
		if (listErrorKind === "unauthorized") {
			void dispatch(logoutUser());
		}
	}, [listErrorKind, dispatch]);

	const openModal = () => {
		setCreateBanner(null);
		setModalOpen(true);
	};

	const closeModal = () => {
		if (createLoading) return;
		setModalOpen(false);
		setCreateBanner(null);
		if (searchParams.get("modal") === "open") {
			const next = new URLSearchParams(searchParams);
			next.delete("modal");
			setSearchParams(next, {replace: true});
		}
	};

	const handleCreate = async (body: PostAthleteV1Request) => {
		setCreateBanner(null);
		try {
			await dispatch(createAthlete(body)).unwrap();
			setModalOpen(false);
			const needsRefetch =
				listQuery.q !== "" || listQuery.tariff_override !== "" || listQuery.offset !== 0;
			if (needsRefetch) {
				if (listQuery.offset !== 0) {
					setListQuery(prev => ({...prev, offset: 0}));
				} else {
					void dispatch(
						fetchAthletes({
							q: listQuery.q,
							offset: 0,
							tariff_override: listQuery.tariff_override || undefined
						})
					);
				}
			}
		} catch (error) {
			const failure = error as {kind?: string};
			if (failure.kind === "conflict") {
				setCreateBanner("Спортсмен с таким телефоном уже есть в базе");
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

	const handleTariffFilterChange = (event: ChangeEvent<HTMLSelectElement>) => {
		const value = parseTariffOverrideParam(event.target.value || null);
		setListQuery(prev => ({...prev, tariff_override: value, offset: 0}));
	};

	const showEmpty = !listLoading && listErrorKind === undefined && list.length === 0;
	const showUnavailable = listErrorKind !== undefined && list.length === 0;
	const emptyRowMessage =
		listQuery.tariff_override !== "" && showEmpty
			? "По выбранному типу тарифа спортсменов нет"
			: "Пока нет спортсменов";

	const listAlert = useMemo(() => {
		if (listErrorKind === "forbidden") {
			return "Доступ только для администратора клуба.";
		}
		if (listErrorKind === "service" || listErrorKind === "request") {
			return "Не удалось загрузить список. Проверьте подключение и попробуйте снова.";
		}
		return null;
	}, [listErrorKind]);

	const openAthlete = (athlete: AthleteV1Response) => {
		navigate(`/athletes/${athlete.id}`);
	};

	const onRowKey = (event: KeyboardEvent<HTMLTableRowElement>, athlete: AthleteV1Response) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			openAthlete(athlete);
		}
	};

	const canPageBack = offset > 0;
	const canPageForward = offset + limit < total;
	const tableColSpan = 5;

	return (
		<>
			<header className="page-head">
				<div>
					<h1>Спортсмены</h1>
					<p className="page-head__sub">Создание и просмотр карточек спортсменов</p>
				</div>
				<div className="page-head__actions">
					<button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={openModal}>
						＋ Добавить спортсмена
					</button>
				</div>
			</header>

			<div className="athletes-toolbar data-table-toolbar">
				<label className="academy-field academy-field--search">
					<span className="academy-field__label">Поиск</span>
					<input
						className="academy-field__control academy-field__control--toolbar"
						type="search"
						name="q"
						autoComplete="off"
						maxLength={ATHLETES_SEARCH_Q_MAX_LEN}
						value={searchInput}
						placeholder="ФИО, телефон, дата рождения"
						aria-label="Поиск: ФИО, телефон, дата рождения"
						onChange={event => setSearchInput(trimToMax(event.target.value, ATHLETES_SEARCH_Q_MAX_LEN))}
					/>
				</label>
				<label className="academy-field academy-field--tariff-override-filter">
					<span className="academy-field__label">Тип тарифа</span>
					<select
						className="academy-field__control academy-field__control--toolbar"
						name="tariff_override"
						value={listQuery.tariff_override}
						aria-label="Фильтр по типу тарифа"
						onChange={handleTariffFilterChange}
					>
						<option value="">Все типы</option>
						<option value="inherit_group">Как у группы</option>
						<option value="custom">Своя цена</option>
						<option value="multiplier">Скидка / надбавка</option>
						<option value="exempt">Бесплатно</option>
						<option value="family">Семейный</option>
					</select>
				</label>
			</div>

			{listAlert ? (
				<p className="academy-alert academy-alert--error" role="alert">
					{listAlert}{" "}
					{listErrorKind !== "forbidden" ? (
						<button type="button" className="btn btn--link" onClick={() => loadListAtOffset(listQuery.offset)}>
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
				<table className="data-table athletes-list-table">
					<thead>
						<tr>
							<th scope="col">Спортсмен</th>
							<th scope="col">Телефон</th>
							<th scope="col">Квалификация</th>
							<th scope="col">Тариф</th>
							<th scope="col">Примечание</th>
						</tr>
					</thead>
					<tbody>
						{listLoading ? (
							<tr className="data-table__skeleton">
								<td colSpan={tableColSpan}>
									<span className="data-table__skeleton-bar data-table__skeleton-bar--short"/>
								</td>
							</tr>
						) : null}
						{!listLoading && showEmpty ? (
							<tr className="data-table__empty">
								<td colSpan={tableColSpan}>{emptyRowMessage}</td>
							</tr>
						) : null}
						{!listLoading && showUnavailable && !showEmpty ? (
							<tr className="data-table__empty">
								<td colSpan={tableColSpan}>Данные недоступны</td>
							</tr>
						) : null}
						{!listLoading
							? list.map(athlete => {
								const name = formatPersonName(athlete.first_name, athlete.last_name, athlete.patronymic);
								const status = activityStatusLabel(athlete.activity_status);
								return (
									<tr
										key={athlete.id}
										className="data-table__row--interactive"
										tabIndex={0}
										role="link"
										aria-label={`Открыть карточку: ${name}`}
										onClick={() => openAthlete(athlete)}
										onKeyDown={event => onRowKey(event, athlete)}
									>
										<td className="data-table__cell-primary">
											<div className="data-table__person">
												<span className="data-table__mini-avatar" aria-hidden="true">
													{athleteInitials(athlete.first_name, athlete.last_name)}
												</span>
												<span className="data-table__person-main">
													<span className="data-table__person-line">
														{name}{" "}
														<span
															className={`data-table__status data-table__status--${
																status.active ? "active" : "inactive"
															}`}
														>
															{status.text}
														</span>
													</span>
													<span className="data-table__meta">
														{formatAgeRu(athlete.birth_date)} · {formatDateRu(athlete.birth_date)}
													</span>
												</span>
											</div>
										</td>
										<td data-label="Телефон">{formatAthletePhoneDisplay(athlete.phone)}</td>
										<td data-label="Квалификация">
											<KyokushinQualificationTableCell
												code={athlete.kyokushin_qualification_code}
											/>
										</td>
										<AthleteTariffCell summary={athlete.billing_summary} />
										<td className="data-table__note" data-label="Примечание">
											{formatNoteCell(athlete.note)}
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
						onClick={() => loadListAtOffset(Math.max(0, offset - limit))}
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
						onClick={() => loadListAtOffset(offset + limit)}
					>
						Вперёд
					</button>
				</div>
			) : null}

			<AthleteCreateModal
				open={modalOpen}
				submitting={createLoading}
				bannerError={createBanner}
				onClose={closeModal}
				onSubmit={body => void handleCreate(body)}
				onClearServerErrors={() => setCreateBanner(null)}
			/>
		</>
	);
};

export default AthletesPage;