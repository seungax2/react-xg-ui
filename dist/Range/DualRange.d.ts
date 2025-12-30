import React, { CSSProperties } from "react";
import "./Range.scss";
type DataProps = {
    from: number;
    to: number;
};
type RangeProps = {
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    style?: CSSProperties;
    className?: string;
    min?: number;
    max?: number;
    step?: number;
    from: number;
    to: number;
    onChange: (data: DataProps) => void;
    width?: number;
    unit?: string;
    fromDisabled?: boolean;
    toDisabled?: boolean;
};
export default function DualRange({ viewType, theme, style, className, min, max, step, from, to, onChange, width, unit, fromDisabled, toDisabled, }: RangeProps): React.JSX.Element;
export {};
