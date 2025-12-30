import React, { CSSProperties, ReactNode } from "react";
import "./List.scss";
type ServersideFnProps = {
    limit: number;
    page: number;
    [key: string]: any;
};
type ResponseProps = {
    [key: string]: any;
};
type PaginationListProps = {
    maxRow: number;
    hasSearchData: boolean;
    searchData: object;
    searchDataObjectName: string;
    serverSideFn: (props: ServersideFnProps) => Promise<ResponseProps>;
    renderItem: (props: any) => ReactNode;
    id?: string;
    theme?: "xg" | "smes" | "bems";
    className?: string;
    style?: CSSProperties;
    isReset?: boolean;
    viewType?: "web" | "mobile";
    pageGroupSize?: number;
    primaryKey?: string;
    dataKey?: string | "data";
    totalKey?: string | "total";
    isInit?: boolean;
    noDataView?: ReactNode;
    locale?: "ko" | "en";
    isTopPagination?: boolean;
};
export default function PaginationList({ id, theme, className, style, isReset, viewType, maxRow, pageGroupSize, hasSearchData, searchData, searchDataObjectName, serverSideFn, primaryKey, dataKey, totalKey, renderItem, isInit, noDataView, locale, isTopPagination, }: PaginationListProps): React.JSX.Element;
export {};
