import React, { CSSProperties, ReactNode } from "react";
import "./List.scss";
type ServersideFnProps = {
    limit: number;
    page: number;
    add?: number;
    [key: string]: any;
};
type ResponseProps = {
    [key: string]: any;
};
type ListProps = {
    itemHeight: number;
    maxRow: number;
    hasSearchData: boolean;
    searchData: object;
    searchDataObjectName: string;
    serverSideFn: (props: ServersideFnProps) => Promise<ResponseProps>;
    renderItem: (props: any) => ReactNode;
    id?: string;
    className?: string;
    style?: CSSProperties;
    isReset?: boolean;
    viewType?: "web" | "mobile";
    primaryKey?: string;
    dataKey?: string | "data";
    totalKey?: string | "total";
    isInit?: boolean;
    noDataView?: ReactNode;
    locale?: "ko" | "en";
    isRerenderBody?: boolean;
    rerenderCallback?: () => void;
};
export default function List({ id, className, style, viewType, isReset, itemHeight, maxRow, hasSearchData, searchData, searchDataObjectName, serverSideFn, primaryKey, dataKey, totalKey, renderItem, isInit, noDataView, locale, isRerenderBody, rerenderCallback, }: ListProps): React.JSX.Element;
export {};
