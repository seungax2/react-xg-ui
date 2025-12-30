import React, { CSSProperties } from "react";
import "./Icon.scss";
type IconProps = {
    id: string;
    viewType?: "web" | "mobile";
    style?: CSSProperties;
    width?: number;
    height?: number;
    viewBox?: string;
    fill?: string | null;
};
export default function Icon({ id, viewType, style, width, height, viewBox, fill, ...rest }: IconProps & React.HTMLAttributes<HTMLOrSVGElement>): React.JSX.Element;
export {};
