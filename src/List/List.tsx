import React, { CSSProperties, ReactNode } from "react"
import classname from "classnames"
import { map, ceil, find, isNil, isEqual } from "lodash-es"
import { common } from "../locale/resouces"
import { Icon } from "../Icon"
import { Loader } from "../Loader"

import "./List.scss"

type ServersideFnProps = {
  limit: number
  page: number
  add?: number
  [key: string]: any
}
type ResponseProps = {
  [key: string]: any
}
type PageDataProps = {
  currentPages: number[]
  pageSize: number | null
}
type ListProps = {
  itemHeight: number
  maxRow: number
  hasSearchData: boolean
  searchData: object
  searchDataObjectName: string
  serverSideFn: (props: ServersideFnProps) => Promise<ResponseProps>
  renderItem: (props: any) => ReactNode
  id?: string
  className?: string
  style?: CSSProperties
  isReset?: boolean
  viewType?: "web" | "mobile"
  primaryKey?: string
  dataKey?: string | "data"
  totalKey?: string | "total"
  isInit?: boolean
  noDataView?: ReactNode
  locale?: "ko" | "en"
  isRerenderBody?: boolean
  rerenderCallback?: () => void
}

export default function List({
  id,
  className,
  style,
  viewType = "web",
  isReset,
  itemHeight,
  maxRow,
  hasSearchData = false,
  searchData,
  searchDataObjectName = "searchTextData",
  serverSideFn,
  primaryKey,
  dataKey,
  totalKey,
  renderItem,
  isInit,
  noDataView,
  locale,
  isRerenderBody,
  rerenderCallback,
}: ListProps) {
  const dataFetchedRef = React.useRef(false)
  const containerEl = React.useRef<HTMLDivElement>(null)
  const prevSearchDataRef = React.useRef<object | null>(searchData)

  const [isLoading, setIsLoading] = React.useState(false)
  const [updateBody, setUpdateBody] = React.useState(0)
  const [pagedData, setPagedData] = React.useState([])
  const [lastScrollTop, setLastScrollTop] = React.useState<number>(0)
  const [pageData, setPageData] = React.useState<PageDataProps>({
    currentPages: [0, 1],
    pageSize: null,
  })
  const [totalPageSize, setTotalPageSize] = React.useState<number | null>(null)

  const paginateServerSide = async () => {
    const isInitDataFecth = !dataFetchedRef.current
    if (!isLoading && containerEl.current && isInit) {
      const calcMaxRow = maxRow

      const { pageSize, currentPages } = pageData

      const page = currentPages[0]
      const limit = pageSize || calcMaxRow + 2
      const add = limit * pageData.currentPages.length - limit

      const param: ServersideFnProps = {
        page: page,
        limit: limit,
        add: add,
      }

      if (hasSearchData) {
        param[searchDataObjectName || "searchTextData"] = searchData || null
      }

      setIsLoading(true)
      serverSideFn(param)
        .then((data) => {
          if (data) {
            const startIndex = page * limit
            const convertData = primaryKey
              ? data[dataKey || "data"]
              : map(data[dataKey || "data"], (row, i) => ({
                  ...row,
                  index: startIndex + i,
                }))

            setTotalPageSize(
              ceil(data[totalKey || "total"] / (calcMaxRow || 1))
            )
            setPagedData(convertData)
            if (isInitDataFecth) {
              setPageData((state) => {
                return {
                  ...state,
                  pageSize: limit,
                }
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

  const virtualizedList = async (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    const container = e.target as HTMLElement
    // console.log(container, container.scrollTop)
    const scrollTop = container.scrollTop
    const { currentPages, pageSize } = pageData
    let direction = "down"

    if (pageData && lastScrollTop > scrollTop) {
      direction = "up"
    }

    setLastScrollTop(scrollTop)

    if (direction === "up" && currentPages[0] === 0) {
      // 첫페이지일때 위 스크롤 액션 x
      return
    } else if (
      // 마지막 페이지일때 아래 스크롤 액션 x
      direction === "down" &&
      currentPages.indexOf(totalPageSize ? totalPageSize - 1 : -1) !== -1
    ) {
      return
    } else {
      const anchor = await getAnchorElementData(container)

      const segment = itemHeight

      // row 두개 스크롤 되면 위 내용 불러오기
      const upperThreshold = segment * 2
      // row 페이지 사이즈 -1 만큼 스크롤 되면 아래 내용 불러오기
      const lowerThreshold = segment * (pageSize || 10) + segment
      const scrollHeight = segment * (pageSize || 10)

      if (
        direction === "down" &&
        scrollTop > lowerThreshold &&
        !(scrollTop - scrollHeight < upperThreshold)
      ) {
        if (!isLoading) {
          setPageData({
            ...pageData,
            currentPages: [currentPages[0] + 1, currentPages[1] + 1],
          })
        }
        repositionByAnchor(container, anchor, direction, segment)
      } else if (direction === "up" && scrollTop < upperThreshold) {
        if (!isLoading) {
          setPageData({
            ...pageData,
            currentPages: [currentPages[0] - 1, currentPages[1] - 1],
          })
        }
        repositionByAnchor(container, anchor, direction, segment)
      }
    }
  }

  const getAnchorElementData = (
    el: HTMLElement
  ): Promise<{
    id: string | null | undefined
    offset: number | null
  }> => {
    return new Promise(function (resolve, reject) {
      const scrollTop = el.scrollTop
      const elements = el.querySelectorAll(
        ".list_item"
      ) as NodeListOf<HTMLElement>

      const anchor: HTMLElement | undefined = find(elements, (item) => {
        if (item.offsetTop >= scrollTop) {
          return true
        } else {
          return false
        }
      })

      resolve({
        id: anchor?.getAttribute("id"),
        offset: anchor ? scrollTop - anchor.offsetTop : null,
      })
    })
  }

  const repositionByAnchor = (
    container: HTMLElement,
    anchor: {
      id: string | null | undefined
      offset: number | null
    },
    direction: String,
    segment: number
  ) => {
    const el = container.querySelector(`#${anchor.id}`) as HTMLElement
    // up 일때 너무 빠르면 el.offsetTop 못찾고 0으로 오는 이슈가 있어서 최소값(upperThreshold 값) 지정
    const offsetTop =
      direction === "down" ? el.offsetTop : el.offsetTop || segment * 2

    if (!isNil(anchor.offset)) {
      const position = offsetTop + anchor.offset
      container.scroll(0, position ? position : offsetTop)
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
  }, [pageData.currentPages])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (isReset) {
      setPageData((state) => {
        return {
          ...state,
          currentPages: [0, 1],
        }
      })
      containerEl.current?.scroll(0, 0)
    }
  }, [isReset])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (isRerenderBody) {
      setUpdateBody((state) => state + 1)
    }
  }, [isRerenderBody])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (
      hasSearchData &&
      !isEqual(prevSearchDataRef.current || null, searchData)
    ) {
      setPageData((state) => {
        return {
          ...state,
          currentPages: [0, 1],
        }
      })
      containerEl.current?.scroll(0, 0)
      prevSearchDataRef.current = searchData
    }
  }, [searchData])

  const renderBody = React.useMemo(() => {
    if (pagedData && pagedData.length > 0) {
      setTimeout(() => {
        if (rerenderCallback && isRerenderBody) {
          rerenderCallback()
        }
      })
      return map(pagedData || [], (item) => {
        const itemId = item[primaryKey || "index"]
        return (
          <div className="list_item" id={`list_item_${itemId}`} key={itemId}>
            {renderItem(item)}
          </div>
        )
      })
    } else {
      if (isLoading) {
        return (
          <div className="flex_column flex_grow center no_data">
            <Loader />
          </div>
        )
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
  }, [isLoading, pagedData, locale, viewType, updateBody])

  return (
    <div
      id={id}
      className={classname(
        "list_container",
        "flex_column",
        viewType,
        className
      )}
      ref={containerEl}
      style={maxRow ? { height: itemHeight * maxRow + "px", ...style } : style}
      onScroll={(e) => {
        virtualizedList(e)
      }}
    >
      {renderBody}
    </div>
  )
}
