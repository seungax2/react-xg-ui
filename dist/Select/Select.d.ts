import React, { CSSProperties } from "react";
import "./Select.scss";
type ServersideFnProps = {
    limit: number;
    page: number;
    add?: number;
    [key: string]: any;
};
type ResponseProps = {
    [key: string]: any;
};
type ItemProps = {
    name: string;
    value: any;
    [key: string]: any;
};
type SelectCommonProps = {
    id?: string;
    viewType?: "web" | "mobile";
    theme?: "xg" | "smes" | "bems";
    size?: "lg" | "md" | "sm";
    style?: CSSProperties;
    onChange: (item: ItemProps | ItemProps[] | null) => void;
    type?: "search" | "default";
    className?: string;
    placeholder?: string | undefined;
    value?: ItemProps | null | any;
    maxRow?: number;
    isMulti?: boolean;
    left?: number | string;
    right?: number | string;
    bottom?: number | string;
    top?: number | string;
    isState?: "error" | undefined;
    errorMessage?: string | undefined;
    locale?: "ko" | "en";
    hasAll?: boolean;
};
interface ServerSideProps extends SelectCommonProps {
    isServerSide: true;
    options: null;
    serverSideFn: (props: ServersideFnProps) => Promise<ResponseProps>;
    dataKey?: string | "data";
    totalKey?: string | "total";
    searchDataObjectName?: string | "searchTextData";
    searchTextKey?: string | "name";
}
interface LocalSideProps extends SelectCommonProps {
    isServerSide?: false;
    options: ItemProps[];
    serverSideFn?: null;
    dataKey?: undefined;
    totalKey?: undefined;
    searchDataObjectName?: undefined;
    searchTextKey?: undefined;
}
type SelectProps = ServerSideProps | LocalSideProps;
export default function Select({ id, viewType, theme, size, options, onChange, style, type, className, placeholder, value, maxRow, isMulti, left, right, bottom, top, isState, errorMessage, locale, hasAll, isServerSide, serverSideFn, dataKey, totalKey, searchDataObjectName, searchTextKey, }: SelectProps): React.JSX.Element;
export {};
