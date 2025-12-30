import React, { CSSProperties, ReactNode } from "react"
import classname from "classnames"
import { map, ceil, range } from "lodash-es"
import { common } from "../locale/resouces"
import { Icon } from "../Icon"
import { Loader } from "../Loader"

import "./List.scss"

type ServersideFnProps = {
  limit: number
  page: number
  [key: string]: any
}
type ResponseProps = {
  [key: string]: any
}
type PageDataProps = {
  pageSize: number
  currentPage: number
  pageGroupCurrent: number
}
type PaginationListProps = {
  maxRow: number
  hasSearchData: boolean
  searchData: object
  searchDataObjectName: string
  serverSideFn: (props: ServersideFnProps) => Promise<ResponseProps>
  renderItem: (props: any) => ReactNode
  id?: string
  theme?: "xg" | "smes" | "bems"
  className?: string
  style?: CSSProperties
  isReset?: boolean
  viewType?: "web" | "mobile"
  pageGroupSize?: number
  primaryKey?: string
  dataKey?: string | "data"
  totalKey?: string | "total"
  isInit?: boolean
  noDataView?: ReactNode
  locale?: "ko" | "en"
  isTopPagination?: boolean
}

export default function PaginationList({
  id,
  theme = "xg",
  className,
  style,
  isReset,
  viewType = "web",
  maxRow,
  pageGroupSize,
  hasSearchData = false,
  searchData,
  searchDataObjectName = "searchTextData",
  serverSideFn,
  primaryKey,
  dataKey,
  totalKey,
  renderItem,
  isInit = true,
  noDataView,
  locale,
  isTopPagination = false,
}: PaginationListProps) {
  const dataFetchedRef = React.useRef(false)

  const [isLoading, setIsLoading] = React.useState(false)
  const [pagedData, setPagedData] = React.useState([])

  const [pageData, setPageData] = React.useState<PageDataProps | null>(null)
  const [totalPageSize, setTotalPageSize] = React.useState<number | null>(null)

  const onClickPagination = (
    type: "prev" | "next" | "prevGroup" | "nextGroup" | "number",
    e: any,
    number: number | null = null
  ) => {
    e?.preventDefault()
    if (pageData && totalPageSize) {
      const convertPageGroupSize = viewType === "web" ? pageGroupSize || 5 : 5
      const totalPageGroupSize = +ceil(totalPageSize / convertPageGroupSize)
      switch (type) {
        case "prev":
          if (pageData.currentPage && pageData.currentPage > 1) {
            setPageData({
              ...pageData,
              currentPage: pageData.currentPage - 1,
            })
          }
          break
        case "next":
          if (pageData.currentPage < totalPageSize) {
            setPageData({
              ...pageData,
              currentPage: pageData.currentPage + 1,
            })
          }
          break
        case "prevGroup":
          if (pageData.pageGroupCurrent > 1) {
            setPageData({
              ...pageData,
              currentPage:
                convertPageGroupSize * (pageData.pageGroupCurrent - 1),
              pageGroupCurrent: pageData.pageGroupCurrent - 1,
            })
          }
          break
        case "nextGroup":
          if (pageData.pageGroupCurrent < totalPageGroupSize) {
            setPageData({
              ...pageData,
              currentPage:
                convertPageGroupSize * (pageData.pageGroupCurrent + 1 - 1) + 1,
              pageGroupCurrent: pageData.pageGroupCurrent + 1,
            })
          }
          break
        case "number":
          setPageData({
            ...pageData,
            currentPage: number || 1,
            pageGroupCurrent:
              !number || number === 1 ? 1 : pageData.pageGroupCurrent,
          })

          break
      }
    }
  }

  const paginateServerSide = async () => {
    const isInitDataFecth = !dataFetchedRef.current
    if (!isLoading && isInit) {
      let page = 1
      let limit = +maxRow

      if (!isInitDataFecth) {
        if (pageData) {
          const { currentPage, pageSize } = pageData
          page = currentPage
          limit = pageSize
        }
      }

      const param: ServersideFnProps = {
        page: page,
        limit: limit,
      }

      if (hasSearchData) {
        param[searchDataObjectName || "searchTextData"] = searchData || null
      }

      setIsLoading(true)
      serverSideFn(param)
        .then((data) => {
          if (data) {
            setTotalPageSize(ceil(data[totalKey || "total"] / (maxRow || 1)))
            const convertData = primaryKey
              ? data[dataKey || "data"]
              : map(data[dataKey || "data"], (row, i) => ({
                  ...row,
                  index: i,
                }))
            setPagedData(convertData)

            if (isInitDataFecth) {
              setPageData({
                pageSize: limit,
                currentPage: 1,
                pageGroupCurrent: 1,
              })
              dataFetchedRef.current = true
            }
          }
          setIsLoading(false)
        })
        .catch((e) => {
          console.log(
            "[Error] Table paging function is error named serverSideFn ::",
            e
          )
          setIsLoading(false)
        })
    }
  }

  React.useEffect(() => {
    if (isInit) {
      paginateServerSide()
    } else {
      dataFetchedRef.current = false
    }
  }, [isInit])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    paginateServerSide()
  }, [pageData])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (isReset) {
      setPageData((state: PageDataProps | any) => {
        return {
          ...state,
          currentPage: 1,
          pageGroupCurrent: 1,
        }
      })
    }
  }, [isReset])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (hasSearchData) {
      setPageData((state: PageDataProps | any) => {
        return {
          ...state,
          currentPage: 1,
          pageGroupCurrent: 1,
        }
      })
    }
  }, [searchData])

  const renderBody = React.useMemo(() => {
    if (isLoading) {
      return (
        <div className="flex_column flex_grow center no_data">
          <Loader />
        </div>
      )
    } else {
      if (pagedData && pagedData.length > 0) {
        return map(pagedData || [], (item) => {
          const itemId = item[primaryKey || "index"]
          return (
            <div className="list_item" id={`list_item_${itemId}`} key={itemId}>
              {renderItem(item)}
            </div>
          )
        })
      } else {
        return (
          <div className="flex_column flex_grow center no_data">
            {noDataView || (
              <>
                <Icon
                  id="notice6353"
                  width={63}
                  height={53}
                  viewBox="0 0 63 53"
                  viewType={viewType}
                />
                <span>{common["no_data_found"][locale || "ko"]}</span>
              </>
            )}
          </div>
        )
      }
    }
  }, [isLoading, pagedData, renderItem, viewType])

  const renderPagination = React.useMemo(() => {
    if (totalPageSize && pageData) {
      const convertPageGroupSize = viewType === "web" ? pageGroupSize || 5 : 5
      return (
        <div
          className={classname("page_container", isTopPagination && "is_top")}
        >
          <div className="page_wrap">
            <a
              className="arrow_btn"
              onClick={(e) => onClickPagination("prevGroup", e)}
            >
              <Icon
                id="arrowLeft24"
                viewBox={"0 0 24 24"}
                viewType={viewType}
                fill={
                  pageData.pageGroupCurrent === 1
                    ? "var(--grey-20)"
                    : "var(--grey-50)"
                }
              />
            </a>
            {map(range(1, convertPageGroupSize + 1, 1), (index) => {
              const page =
                index + (+pageData.pageGroupCurrent - 1) * convertPageGroupSize

              if (page < totalPageSize + 1) {
                return (
                  <span className="page_btn_wrap" key={index}>
                    <a
                      className={classname(
                        "page_btn",
                        +pageData.currentPage === page ? "active" : ""
                      )}
                      onClick={(e) => onClickPagination("number", e, page)}
                    >
                      {page}
                    </a>
                  </span>
                )
              }
            })}

            <a
              className="arrow_btn"
              onClick={(e) => onClickPagination("nextGroup", e)}
            >
              <Icon
                id="arrowRight24"
                viewBox={"0 0 24 24"}
                viewType={viewType}
                fill={
                  pageData.pageGroupCurrent ===
                  +ceil(totalPageSize / convertPageGroupSize)
                    ? "var(--grey-20)"
                    : "var(--grey-50)"
                }
              />
            </a>
          </div>
        </div>
      )
    }
  }, [totalPageSize, pageData, pageGroupSize, isTopPagination, viewType])

  return (
    <div
      id={id}
      className={classname(
        "list_container",
        "has_pagination",
        "flex_column",
        theme || "xg",
        viewType,
        className
      )}
      style={style}
    >
      {/* 페이징 버튼 위로 올릴때 */}
      {isTopPagination && renderPagination}

      <div className="list_item_wrap">{renderBody}</div>
      {!isTopPagination && renderPagination}
    </div>
  )
}
