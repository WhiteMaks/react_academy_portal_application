/**
 * Kyokushin rank catalog — must match Go KyokushinQualificationCodes + SQL CHECK.
 */

export const KYOKUSHIN_QUALIFICATION_CODES = [
	"kyu_white",
	"kyu_10",
	"kyu_9",
	"kyu_8",
	"kyu_7",
	"kyu_6",
	"kyu_5",
	"kyu_4",
	"kyu_3",
	"kyu_2",
	"kyu_1",
	"dan_1",
	"dan_2",
	"dan_3",
	"dan_4",
	"dan_5",
	"dan_6",
	"dan_7",
	"dan_8",
	"dan_9",
	"dan_10"
] as const;

export type KyokushinQualificationCode = (typeof KYOKUSHIN_QUALIFICATION_CODES)[number];

export type KyokushinQualification = {
	code: KyokushinQualificationCode;
	label: string;
	/** CSS modifier for belt-select__swatch--* */
	beltSwatch: string;
	sortOrder: number;
};

const KYOKUSHIN_QUALIFICATIONS_RAW: KyokushinQualification[] = [
	{code: "kyu_white", label: "Белый пояс", beltSwatch: "kyu_white", sortOrder: 5},
	{code: "kyu_10", label: "10 кю · Оранжевый пояс", beltSwatch: "kyu_10", sortOrder: 10},
	{code: "kyu_9", label: "9 кю · Оранжевый, синяя полоска", beltSwatch: "kyu_9", sortOrder: 20},
	{code: "kyu_8", label: "8 кю · Синий пояс", beltSwatch: "kyu_8", sortOrder: 30},
	{code: "kyu_7", label: "7 кю · Синий, жёлтая полоска", beltSwatch: "kyu_7", sortOrder: 40},
	{code: "kyu_6", label: "6 кю · Жёлтый пояс", beltSwatch: "kyu_6", sortOrder: 50},
	{code: "kyu_5", label: "5 кю · Жёлтый, зелёная полоска", beltSwatch: "kyu_5", sortOrder: 60},
	{code: "kyu_4", label: "4 кю · Зелёный пояс", beltSwatch: "kyu_4", sortOrder: 70},
	{code: "kyu_3", label: "3 кю · Зелёный, коричневая полоска", beltSwatch: "kyu_3", sortOrder: 80},
	{code: "kyu_2", label: "2 кю · Коричневый пояс", beltSwatch: "kyu_2", sortOrder: 90},
	{code: "kyu_1", label: "1 кю · Коричневый, золотая полоска", beltSwatch: "kyu_1", sortOrder: 100},
	{code: "dan_1", label: "1 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 110},
	{code: "dan_2", label: "2 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 120},
	{code: "dan_3", label: "3 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 130},
	{code: "dan_4", label: "4 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 140},
	{code: "dan_5", label: "5 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 150},
	{code: "dan_6", label: "6 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 160},
	{code: "dan_7", label: "7 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 170},
	{code: "dan_8", label: "8 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 180},
	{code: "dan_9", label: "9 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 190},
	{code: "dan_10", label: "10 дан · Чёрный пояс", beltSwatch: "dan", sortOrder: 200}
];

export const KYOKUSHIN_QUALIFICATIONS: KyokushinQualification[] = [...KYOKUSHIN_QUALIFICATIONS_RAW].sort(
	(a, b) => a.sortOrder - b.sortOrder
);

const codeSet = new Set<string>(KYOKUSHIN_QUALIFICATION_CODES);

export const isKyokushinQualificationCode = (code: string): code is KyokushinQualificationCode =>
	codeSet.has(code);

const byCode = new Map<KyokushinQualificationCode, KyokushinQualification>(
	KYOKUSHIN_QUALIFICATIONS_RAW.map(entry => [entry.code, entry])
);

export const getKyokushinQualification = (
	code: string
): KyokushinQualification | undefined => {
	if (!isKyokushinQualificationCode(code)) return undefined;
	return byCode.get(code);
};

export const KYOKUSHIN_QUALIFICATION_PLACEHOLDER = "Не указана";

export const KYOKUSHIN_QUALIFICATION_FIELD_HINT =
	"Необязательно — текущий пояс или дан по каратэ";