import React, { CSSProperties } from "react";
import "./Calendar.scss";
type DatepickerProps = {
    date: Date | undefined;
    onChange: (date: Date) => void;
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    size?: "lg" | "md" | "sm";
    type?: "day" | "month" | "year" | "time";
    style?: CSSProperties;
    className?: string;
    isShowIcon?: boolean;
    monthNames?: string[];
    weekNames?: string[];
    isDuration?: "start" | "end";
    disabledDate?: Date | undefined;
    left?: number | string;
    right?: number | string;
    bottom?: number | string;
    top?: number | string;
    format?: string;
    locale?: "ko" | "en";
    timeLayoutDirection?: "column" | "row";
    isState?: "default" | "error";
    errorMessage?: string | undefined;
};
/**
 * type 별 format
 * - 년, 월, 일 포맷의 조합으로 특수문자로 구분한다
 * - 년 `yyyy` `yy` `YYYY` `YY`
 * - 월 `mm` `m` `MM` `M`
 * - 일 `dd` `d` `DD` `D`
 *
 * type `day`
 * - ex: `yyyy.mm.dd` `dd.mm.yyyy` `yy-mm-dd` `YY.M.D`
 *
 * type `month`
 * - ex: `yyyy.mm` `mm.yyyy` `yy-mm` `YY.M`
 *
 * type `year`
 * - ex: `yyyy` `yy` `YYYY` `YY`
 */
export default function Datepicker({ theme, size, type, style, viewType, className, date, isShowIcon, onChange, monthNames, weekNames, isDuration, disabledDate, left, right, bottom, top, format, locale, timeLayoutDirection, isState, errorMessage, }: DatepickerProps): React.JSX.Element;
export {};
