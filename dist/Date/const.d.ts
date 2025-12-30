export declare const formatDate: (date: Date, endPoint: string | undefined, format: string | undefined) => string | number;
export declare const getYearFormat: (year: number, format: string) => string | number;
export declare const getMonthFormat: (month: string, format: string) => string;
export declare const getDayFormat: (day: string, format: string) => string;
/**
 * 지정된 날짜가 포함된 달의 행렬을 반환
 * 6주 데이터, 인접한 달포함
 * @param date
 * @returns
 */
export declare const getMonthDays: (date?: Date) => Date[][];
export declare const getTimeFormat: (value: number, type: string) => string | number;
export declare const MONTH_NAMES: string[];
export declare const DAY_TIME = 86400000;
export declare const CALENDAR_FULL_NAMES: string[];
export declare const WEEK_NAMES: string[];
export declare const HOUR_OPTIONS: {
    value: number;
    name: string;
}[];
export declare const MINUTE_OPTIONS: {
    value: number;
    name: string;
}[];
