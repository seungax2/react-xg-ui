import React, { CSSProperties } from "react";
import "./Calendar.scss";
type CalendarProps = {
    date: Date | undefined;
    onChange: (date: Date) => void;
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    style?: CSSProperties;
    className?: string;
    monthNames?: string[];
    weekNames?: string[];
    height?: number;
    isReset?: boolean;
    locale?: "ko" | "en";
};
export default function SelectDayCalendar({ viewType, theme, date, onChange, style, className, monthNames, weekNames, height, isReset, locale, }: CalendarProps): React.JSX.Element;
export {};
