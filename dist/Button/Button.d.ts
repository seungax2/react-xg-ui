import React, { CSSProperties } from "react";
import "./Button.scss";
export type ButtonProps = {
    id?: string;
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    type?: "primary" | "secondary" | "line" | "grey" | "alert" | "user" | "tab" | "icon";
    size?: "lg" | "md" | "sm";
    children?: any;
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    style?: CSSProperties;
    shape?: "square" | "round" | "default";
    className?: string;
    disabled?: boolean;
    isNoPadding?: boolean;
};
export default function Button({ id, viewType, theme, type, size, children, onClick, style, shape, className, disabled, isNoPadding, ...rest }: ButtonProps & React.HTMLAttributes<HTMLButtonElement>): React.JSX.Element;
