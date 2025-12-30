import React, { CSSProperties } from "react";
import "./Loader.scss";
type InputProps = {
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    size?: "lg" | "md" | "sm";
    style?: CSSProperties;
    className?: string;
};
export default function Loader({ viewType, theme, size, style, className, }: InputProps): React.JSX.Element;
export {};
