import React, {FC, useCallback, useEffect, useMemo, useState} from "react";
import {Link} from "react-router-dom";
import AcademyPortalService from "../../../api/AcademyPortalService";
import LinkedAthleteV1Response from "../../../api/models/athlete/LinkedAthleteV1Response";
import {toApiFailure} from "../../../api/ApiError";
import Disclosure from "../common/disclosure/Disclosure";
import {activityStatusLabel} from "../../util/athleteDisplay";
import LinkedAthleteAddModal from "./LinkedAthleteAddModal";
import LinkedAthleteUnlinkConfirmModal from "./LinkedAthleteUnlinkConfirmModal";
import {
	linkedAthleteLinkErrorMessage,
	linkedAthleteUnlinkErrorMessage
} from "./linkedAthleteApiMessages";

export type LinkedAthletesDisclosureProps = {
	athleteId: string;
	onUnauthorized: () => void;
	onLinkedPeersChanged: () => void;
};

const LINKED_LOAD_ERROR = "Не удалось загрузить связанных спортсменов. Проверьте сеть и попробуйте снова.";

const LinkedAthletesDisclosure: FC<LinkedAthletesDisclosureProps> = ({
	athleteId,
	onUnauthorized,
	onLinkedPeersChanged
}) => {
	const [open, setOpen] = useState(false);
	const [linked, setLinked] = useState<LinkedAthleteV1Response[]>([]);
	const [loading, setLoading] = useState(false);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [addOpen, setAddOpen] = useState(false);
	const [addSubmitting, setAddSubmitting] = useState(false);
	const [addBannerError, setAddBannerError] = useState<string | null>(null);
	const [unlinkPeer, setUnlinkPeer] = useState<LinkedAthleteV1Response | null>(null);
	const [unlinkSubmitting, setUnlinkSubmitting] = useState(false);
	const [unlinkBannerError, setUnlinkBannerError] = useState<string | null>(null);

	const excludeIds = useMemo(() => new Set(linked.map(item => item.id)), [linked]);

	const loadLinked = useCallback(async () => {
		setLoading(true);
		setLoadError(null);
		try {
			const response = await AcademyPortalService.getInstance().getLinkedAthletes(athleteId);
			setLinked(response.linked_athletes);
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setLoadError(LINKED_LOAD_ERROR);
		} finally {
			setLoading(false);
		}
	}, [athleteId, onUnauthorized]);

	useEffect(() => {
		setOpen(false);
	}, [athleteId]);

	useEffect(() => {
		if (!open) return;
		void loadLinked();
	}, [open, loadLinked]);

	const openAddModal = () => {
		setAddBannerError(null);
		setAddOpen(true);
	};

	const handleLinkSubmit = async (linkedAthleteId: number) => {
		setAddSubmitting(true);
		setAddBannerError(null);
		try {
			await AcademyPortalService.getInstance().linkAthlete(athleteId, {linked_athlete_id: linkedAthleteId});
			setAddOpen(false);
			await loadLinked();
			onLinkedPeersChanged();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			if (failure.kind === "notFound") {
				setAddOpen(false);
				await loadLinked();
				return;
			}
			setAddBannerError(linkedAthleteLinkErrorMessage(failure));
		} finally {
			setAddSubmitting(false);
		}
	};

	const handleUnlinkConfirm = async () => {
		if (!unlinkPeer) return;
		setUnlinkSubmitting(true);
		setUnlinkBannerError(null);
		try {
			await AcademyPortalService.getInstance().unlinkAthlete(athleteId, String(unlinkPeer.id));
			setUnlinkPeer(null);
			await loadLinked();
			onLinkedPeersChanged();
		} catch (error) {
			const failure = toApiFailure(error);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setUnlinkPeer(null);
			await loadLinked();
			onLinkedPeersChanged();
			if (failure.kind === "notFound") {
				return;
			}
			setUnlinkBannerError(linkedAthleteUnlinkErrorMessage(failure));
		} finally {
			setUnlinkSubmitting(false);
		}
	};

	const hasLinked = linked.length > 0;

	return (
		<>
			<Disclosure
				id="linkedAthletesDisclosure"
				title="Связанные спортсмены"
				open={open}
				onOpenChange={setOpen}
			>
				<p className="athletes-detail__linked-lead" id="linked-athletes-lead">
					Симметричная связь для семейного тарифа — на карточках связанных спортсменов отображается
					та же семья.
				</p>
				{loadError ? (
					<p className="academy-alert academy-alert--error" role="alert">
						{loadError}
					</p>
				) : null}
				{unlinkBannerError && !unlinkPeer ? (
					<p className="academy-alert academy-alert--error" role="alert">
						{unlinkBannerError}
					</p>
				) : null}
				{loading && !hasLinked && !loadError ? (
					<div className="athletes-detail__loading" role="status" aria-live="polite">
						<div className="data-table__spinner" aria-hidden="true" />
						<p className="athletes-detail__loading-text">Загрузка связей…</p>
					</div>
				) : null}
				{!loading && !loadError && !hasLinked ? (
					<div className="athletes-detail__linked-empty" id="linked-athletes-empty">
						<p role="status">Нет связанных спортсменов</p>
						<button
							type="button"
							className="btn btn--primary"
							aria-haspopup="dialog"
							onClick={openAddModal}
						>
							Добавить
						</button>
					</div>
				) : null}
				{hasLinked ? (
					<div id="linked-athletes-filled">
						<ul
							className="athletes-detail__linked-list"
							id="linked-athletes-list"
							aria-label="Связанные спортсмены"
						>
							{linked.map(peer => {
								const status = activityStatusLabel(peer.activity_status);
								return (
									<li key={peer.id} className="athletes-detail__linked-item">
										<div className="athletes-detail__linked-main">
											<Link to={`/athletes/${peer.id}`}>{peer.full_name}</Link>
											<span
												className={`data-table__status data-table__status--${status.active ? "active" : "inactive"}`}
											>
												{status.text}
											</span>
										</div>
										<button
											type="button"
											className="btn btn--small"
											aria-haspopup="dialog"
											disabled={unlinkSubmitting}
											onClick={() => {
												setUnlinkBannerError(null);
												setUnlinkPeer(peer);
											}}
										>
											Удалить связь
										</button>
									</li>
								);
							})}
						</ul>
						<div className="athletes-detail__linked-actions">
							<button
								type="button"
								className="btn btn--primary"
								aria-haspopup="dialog"
								onClick={openAddModal}
							>
								Добавить
							</button>
						</div>
					</div>
				) : null}
			</Disclosure>

			<LinkedAthleteAddModal
				open={addOpen}
				athleteId={athleteId}
				excludeAthleteIds={excludeIds}
				submitting={addSubmitting}
				bannerError={addBannerError}
				onClose={() => {
					if (!addSubmitting) setAddOpen(false);
				}}
				onSubmit={handleLinkSubmit}
				onClearErrors={() => setAddBannerError(null)}
			/>

			<LinkedAthleteUnlinkConfirmModal
				open={unlinkPeer !== null}
				peer={unlinkPeer}
				submitting={unlinkSubmitting}
				onClose={() => {
					if (!unlinkSubmitting) setUnlinkPeer(null);
				}}
				onConfirm={() => void handleUnlinkConfirm()}
			/>
		</>
	);
};

export default LinkedAthletesDisclosure;