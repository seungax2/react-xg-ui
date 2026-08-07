import React, { CSSProperties } from "react";
import "./Table.scss";
type ResponseProps = {
    data: {
        result: boolean;
        [key: string]: any;
    };
    [key: string]: any;
};
type ItemProps = {
    name: string;
    value: any;
    [key: string]: any;
};
type CustomRowIdObjectProps = {
    [key: string | number]: string;
};
type CustomRowStyleProps = {
    [key: string | number]: any;
};
interface TableCommonProps {
    id?: string;
    theme?: "xg" | "smes" | "bems";
    size?: "lg" | "md" | "sm";
    style?: CSSProperties;
    headers: HeaderProps[];
    hasPagination?: boolean;
    primaryKey?: string | "index";
    clickRow?: (rowId: string) => void;
    hasSearch?: boolean;
    maxRow: number;
    pageGroupSize?: number;
    className?: string;
    checkedIdList?: string[];
    customRowStyle?: CustomRowStyleProps;
    customRowIdList?: string[] | CustomRowIdObjectProps;
    isReset?: boolean;
    isResetCurrentPage?: boolean;
    isShowNodata?: boolean;
    noDataView?: any;
    locale?: "ko" | "en";
    isReturnTotalRowData?: boolean;
    isFitHeight?: boolean;
    isShowTitleTooltip?: boolean;
    hasGroupHeader?: number;
    isScrollX?: boolean;
    scrollXColumnMinWidth?: number;
}
interface ServerSideProps extends TableCommonProps {
    isServerSide: true;
    data: null;
    serverSideFn: (props: {
        filterData: {
            sortData: object | null;
            searchTextData: object | null;
            dateData: object | null;
            durationData: object | null;
        } | null;
        limit: number;
        page: number;
        add?: number;
    }) => Promise<ResponseProps>;
    dataKey?: string | "data";
    totalKey?: string | "total";
}
interface LocalSideProps extends TableCommonProps {
    isServerSide: false;
    data: object[];
    serverSideFn: null;
    dataKey: undefined;
    totalKey: undefined;
}
type TableProps = ServerSideProps | LocalSideProps;
interface HeaderCommonProps {
    key: any;
    title: string;
    align?: "center" | "left" | "right" | "justify" | undefined;
    isDisabled?: boolean;
    width?: number;
    searchKey?: string;
    children?: object[];
    filterPlaceholder?: string | undefined;
    filterConvertFn?: (value: string | undefined) => void;
    isFixed?: boolean;
    isGroup?: boolean;
}
interface SelectHeaderProps extends HeaderCommonProps {
    filterType: "select";
    filterOptions: ItemProps[];
}
interface DatetHeaderProps extends HeaderCommonProps {
    filterType: "duration" | "date";
    dateFormat?: "time" | "day" | "month";
}
interface DefaultHeaderProps extends HeaderCommonProps {
    filterType?: "none" | undefined | "sort";
}
type HeaderProps = DefaultHeaderProps | SelectHeaderProps | DatetHeaderProps;
/**
 * header
 */
export default function Table({ id, theme, size, style, headers, data, hasPagination, primaryKey, clickRow, hasSearch, maxRow, pageGroupSize, className, isServerSide, serverSideFn, dataKey, totalKey, checkedIdList, customRowStyle, customRowIdList, isReset, isResetCurrentPage, isShowNodata, noDataView, locale, isReturnTotalRowData, isFitHeight, isShowTitleTooltip, hasGroupHeader, isScrollX, scrollXColumnMinWidth, }: TableProps): React.JSX.Element;
export {};
