import React, {
	createContext,
	FC,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState
} from "react";
import AcademyPortalService from "../../../api/AcademyPortalService";
import {toApiFailure} from "../../../api/ApiError";
import AthleteBillingProfileV1Response from "../../../api/models/payments/AthleteBillingProfileV1Response";
import AthleteFamilyContextV1Response from "../../../api/models/payments/AthleteFamilyContextV1Response";
import GetAthleteBillingV1Response from "../../../api/models/payments/GetAthleteBillingV1Response";
import {buildFamilyRosterNames} from "../../util/athleteVisitsFamilyDisplay";

export const ATHLETE_DETAIL_PAYMENT_HISTORY_LIMIT = 20;

const ASIDE_LOAD_ERROR =
	"Не удалось загрузить посещения и тариф. Проверьте соединение и попробуйте снова.";

export type AthleteDetailAsideContextValue = {
	billing: GetAthleteBillingV1Response | null;
	profile: AthleteBillingProfileV1Response | null;
	familyContext: AthleteFamilyContextV1Response | null;
	familyRosterNames: string[];
	loading: boolean;
	error: string | null;
	reload: () => Promise<void>;
	replaceProfile: (profile: AthleteBillingProfileV1Response) => void;
};

const AthleteDetailAsideContext = createContext<AthleteDetailAsideContextValue | null>(null);

export function useAthleteDetailAside(): AthleteDetailAsideContextValue {
	const ctx = useContext(AthleteDetailAsideContext);
	if (!ctx) {
		throw new Error("useAthleteDetailAside must be used within AthleteDetailAsideProvider");
	}
	return ctx;
}

export type AthleteDetailAsideProviderProps = {
	athleteId: string;
	reloadNonce?: number;
	athleteFirstName: string;
	athleteLastName: string;
	athletePatronymic?: string | null;
	onUnauthorized: () => void;
	children: ReactNode;
};

export const AthleteDetailAsideProvider: FC<AthleteDetailAsideProviderProps> = ({
	athleteId,
	reloadNonce = 0,
	athleteFirstName,
	athleteLastName,
	athletePatronymic,
	onUnauthorized,
	children
}) => {
	const [billing, setBilling] = useState<GetAthleteBillingV1Response | null>(null);
	const [profile, setProfile] = useState<AthleteBillingProfileV1Response | null>(null);
	const [familyContext, setFamilyContext] = useState<AthleteFamilyContextV1Response | null>(null);
	const [familyRosterNames, setFamilyRosterNames] = useState<string[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const loadGenerationRef = useRef(0);

	const load = useCallback(async () => {
		const generation = ++loadGenerationRef.current;
		setLoading(true);
		setError(null);
		const service = AcademyPortalService.getInstance();
		try {
			const [billingData, profileData] = await Promise.all([
				service.getAthleteBillingV1(athleteId, {
					payment_limit: ATHLETE_DETAIL_PAYMENT_HISTORY_LIMIT
				}),
				service.getAthleteBillingProfileV1(athleteId)
			]);

			let familyCtx: AthleteFamilyContextV1Response | null = null;
			try {
				familyCtx = await service.getAthleteFamilyContextV1(athleteId);
			} catch (familyErr) {
				const failure = toApiFailure(familyErr);
				if (failure.kind === "unauthorized") {
					onUnauthorized();
					return;
				}
			}

			let roster: string[] = [];
			if (
				profileData.tariff_override === "family" &&
				familyCtx?.family_tariff_active &&
				(familyCtx.member_count ?? 0) >= 2
			) {
				try {
					const linked = await service.getLinkedAthletes(athleteId);
					roster = buildFamilyRosterNames({
						athleteFirstName,
						athleteLastName,
						athletePatronymic,
						linkedFullNames: linked.linked_athletes.map(item => item.full_name)
					});
				} catch {
					roster = [];
				}
			}

			if (loadGenerationRef.current !== generation) {
				return;
			}
			setBilling(billingData);
			setProfile(profileData);
			setFamilyContext(familyCtx);
			setFamilyRosterNames(roster);
		} catch (err) {
			if (loadGenerationRef.current !== generation) {
				return;
			}
			const failure = toApiFailure(err);
			if (failure.kind === "unauthorized") {
				onUnauthorized();
				return;
			}
			setBilling(null);
			setProfile(null);
			setFamilyContext(null);
			setFamilyRosterNames([]);
			setError(ASIDE_LOAD_ERROR);
		} finally {
			if (loadGenerationRef.current === generation) {
				setLoading(false);
			}
		}
	}, [
		athleteFirstName,
		athleteId,
		athleteLastName,
		athletePatronymic,
		onUnauthorized
	]);

	useEffect(() => {
		void load();
	}, [load, reloadNonce]);

	const replaceProfile = useCallback((next: AthleteBillingProfileV1Response) => {
		setProfile(next);
	}, []);

	const value = useMemo(
		(): AthleteDetailAsideContextValue => ({
			billing,
			profile,
			familyContext,
			familyRosterNames,
			loading,
			error,
			reload: load,
			replaceProfile
		}),
		[billing, profile, familyContext, familyRosterNames, loading, error, load, replaceProfile]
	);

	return (
		<AthleteDetailAsideContext.Provider value={value}>{children}</AthleteDetailAsideContext.Provider>
	);
};