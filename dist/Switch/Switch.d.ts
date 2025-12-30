import React, { CSSProperties } from "react";
import "./Switch.scss";
type CheckboxProps = {
    id: string;
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    style?: CSSProperties;
    size?: "lg" | "md" | "sm";
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    className?: string;
    disabled?: boolean | undefined;
    checked?: boolean | undefined;
    defaultChecked?: boolean | undefined;
};
export default function Switch({ id, viewType, theme, onChange, style, size, className, checked, defaultChecked, disabled, }: CheckboxProps): React.JSX.Element;
export {};
