import React, { CSSProperties } from "react";
import "./Calendar.scss";
type DragSelectProps = {
    start: Date | undefined;
    end: Date | undefined;
};
type ResponseProps = {
    data: any;
    [key: string]: any;
};
type eventProps = {
    id?: string | number;
    date: Date;
    color?: string;
    name: string;
};
type CalendarProps = {
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    style?: CSSProperties;
    className?: string;
    monthNames?: string[];
    weekNames?: string[];
    height?: number;
    event?: eventProps[];
    getEventDataFn?: (month: Date) => Promise<ResponseProps>;
    onClickEvent?: (id: string | number) => void;
    onDoubleClickDate?: (date: Date) => void;
    isReset?: boolean;
    locale?: "ko" | "en";
    onDragEnd?: (dates: DragSelectProps) => void | undefined;
    selectedDateList?: Date[] | undefined;
};
export default function Calendar({ viewType, theme, style, className, monthNames, weekNames, height, event, getEventDataFn, onClickEvent, onDoubleClickDate, isReset, locale, onDragEnd, selectedDateList, }: CalendarProps): React.JSX.Element;
export {};
