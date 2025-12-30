import React, { CSSProperties } from "react";
import "./Range.scss";
type DataProps = {
    from: ItemProps;
    to: ItemProps;
};
type ItemProps = {
    name: string;
    value: any;
    [key: string]: any;
};
type OptionRangeProps = {
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    style?: CSSProperties;
    locale?: "ko" | "en";
    className?: string;
    from: ItemProps;
    to: ItemProps;
    onChange: (data: DataProps) => void;
    width?: number;
    customOptions: ItemProps[];
    fromDisabled?: boolean;
    toDisabled?: boolean;
    minUnit?: number;
};
/**
 * type ItemProps = { name: string; value: any; [key: string]: any }
 *
 * minUnit = 60/[minUnit] 시 나머지가 0이 나오는 값(ex. 5,10,15,20,30 분) 으로 쓸것을 권장
 */
export default function TimeRange({ viewType, theme, style, locale, className, from, to, onChange, width, customOptions, fromDisabled, toDisabled, minUnit, }: OptionRangeProps): React.JSX.Element;
export {};
