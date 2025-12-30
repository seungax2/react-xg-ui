import React, { ReactNode, CSSProperties } from "react";
import "./Masonry.scss";
export type MasonryProps = {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export default function MasonryChildBox({ children, className, style, }: MasonryProps): React.JSX.Element;
