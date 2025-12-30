import React, { CSSProperties } from "react";
import "./Tab.scss";
type ItemProps = {
    name: string;
    id: any;
    [key: string]: any;
};
type TabProps = {
    id?: string;
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    size?: "lg" | "md" | "sm";
    style?: CSSProperties;
    className?: string;
    type: "default" | "white";
    onChange: (id: string) => void;
    selectedTabId: string | number;
    disabled: boolean;
    data: ItemProps[];
    isFitTab: boolean;
};
export default function Tab({ id, viewType, theme, size, style, className, type, onChange, selectedTabId, disabled, data, isFitTab, }: TabProps): React.JSX.Element;
export {};
