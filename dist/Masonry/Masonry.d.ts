import React, { CSSProperties, ReactElement } from "react";
import "./Masonry.scss";
export type MasonryProps = {
    children: ReactElement | ReactElement[];
    gap?: number;
    columnWidth?: number;
    gridRowHeight?: number;
    style?: CSSProperties;
};
export default function Masonry({ children, gap, columnWidth, gridRowHeight, style, }: MasonryProps): React.JSX.Element;
