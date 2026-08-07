import React, { CSSProperties } from "react"
import {
  isEmpty,
  find,
  map,
  filter,
  keys,
  ceil,
  slice,
  take,
  round,
  mapValues,
  range,
  sum,
  indexOf,
  isDate,
  isNil,
  isArray,
} from "lodash-es"
import classname from "classnames"
import { Icon } from "../Icon"
import { Button } from "../Button"
import { Checkbox } from "../Checkbox"
import { Input } from "../Input"
import { Select } from "../Select"
import { Datepicker, DurationDatepicker } from "../Date"
import { getRenderCols, useWindowSize } from "../const"
import { common } from "../locale/resouces"

import "./Table.scss"

type ResponseProps = {
  data: { result: boolean; [key: string]: any }
  [key: string]: any
}
type ItemProps = {
  name: string
  value: any
  [key: string]: any
}
type DurationProps = {
  start: Date | undefined
  end: Date | undefined
}
type SortProps = {
  key: string
  value: "desc" | "asc" | null
}
type SearchTextProps = {
  key: string
  value: string | null
}
type SearchSelectProps = {
  key: string
  value: object | null
}
type SearchDateProps = {
  key: string
  value: Date | undefined
}
type SearchDurationDateProps = {
  key: string
  value: DurationProps | null
}
type FilterDataProps = {
  key: string
  filterType: string | null
  sortValue: "desc" | "asc" | null
  searchTextValue: string | null
  searchSelectValue: object | null
  searchDateValue: Date | undefined | null
  searchDurationDateValue: DurationProps | null
  isOpen: boolean
}
type PageDataProps = {
  pageSize: number
  currentPage: number
  pageGroupCurrent: number
}
type VirtualizedPageDataProps = {
  currentPages: number[]
  pageSize: number | null
}

type CustomRowIdObjectProps = {
  [key: string | number]: string
}
type CustomRowStyleProps = {
  [key: string | number]: any
}

interface TableCommonProps {
  id?: string
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  style?: CSSProperties
  headers: HeaderProps[]
  hasPagination?: boolean
  primaryKey?: string | "index"
  clickRow?: (rowId: string) => void
  hasSearch?: boolean
  maxRow: number
  pageGroupSize?: number
  className?: string
  checkedIdList?: string[]
  customRowStyle?: CustomRowStyleProps
  customRowIdList?: string[] | CustomRowIdObjectProps
  isReset?: boolean
  isResetCurrentPage?: boolean
  isShowNodata?: boolean
  noDataView?: any
  locale?: "ko" | "en"
  isReturnTotalRowData?: boolean
  isFitHeight?: boolean
  isShowTitleTooltip?: boolean
  hasGroupHeader?: number
  isScrollX?: boolean
  scrollXColumnMinWidth?: number
}

interface ServerSideProps extends TableCommonProps {
  isServerSide: true
  data: null
  serverSideFn: (props: {
    filterData: {
      sortData: object | null
      searchTextData: object | null
      dateData: object | null
      durationData: object | null
    } | null
    limit: number
    page: number
    add?: number
    // selectItemCt?: number
  }) => Promise<ResponseProps>
  dataKey?: string | "data"
  totalKey?: string | "total"
}
interface LocalSideProps extends TableCommonProps {
  isServerSide: false
  data: object[]
  serverSideFn: null
  dataKey: undefined
  totalKey: undefined
}

type TableProps = ServerSideProps | LocalSideProps

interface HeaderCommonProps {
  key: any
  title: string
  align?: "center" | "left" | "right" | "justify" | undefined
  isDisabled?: boolean
  width?: number
  searchKey?: string
  children?: object[]
  filterPlaceholder?: string | undefined
  filterConvertFn?: (value: string | undefined) => void
  isFixed?: boolean
  isGroup?: boolean // 개발에 필요해서 해당 컴포넌트에서 직접넣는 값
}
interface SelectHeaderProps extends HeaderCommonProps {
  filterType: "select"
  filterOptions: ItemProps[]
}
interface DatetHeaderProps extends HeaderCommonProps {
  filterType: "duration" | "date"
  dateFormat?: "time" | "day" | "month"
}

interface DefaultHeaderProps extends HeaderCommonProps {
  filterType?: "none" | undefined | "sort"
}

type HeaderProps = DefaultHeaderProps | SelectHeaderProps | DatetHeaderProps

/**
 * header
 */
export default function Table({
  id,
  theme = "xg",
  size = "lg",
  style,
  headers,
  data,
  hasPagination,
  primaryKey = "index",
  clickRow,
  hasSearch,
  maxRow,
  pageGroupSize,
  className,
  isServerSide,
  serverSideFn,
  dataKey,
  totalKey,
  checkedIdList,
  customRowStyle,
  customRowIdList,
  isReset,
  isResetCurrentPage,
  isShowNodata,
  noDataView = null,
  locale = "ko",
  isReturnTotalRowData,
  isFitHeight,
  isShowTitleTooltip,
  hasGroupHeader = 0,
  isScrollX = false,
  scrollXColumnMinWidth = 120,
}: TableProps) {
  const dataFetchedRef = React.useRef(false)
  const rowEl = React.useRef<HTMLTableRowElement>(null)
  const tbodyEl = React.useRef<HTMLTableSectionElement>(null)
  const resetScrollTimer = React.useRef<number | null>(null)
  const cloneTableTbodyEl = React.useRef<HTMLTableSectionElement>(null)
  // const mouseEnterResetTimer = React.useRef<number | null>(null)

  const csStyle: CSSProperties = style || {}

  const [width, height] = useWindowSize()

  const [initData, setInitData] = React.useState<object[]>([])
  const [initHeaders, setInitHeaders] = React.useState<HeaderProps[]>([])
  const [convertedHeaders, setConvertedHeaders] = React.useState<HeaderProps[]>(
    [],
  )
  const [pagedData, setPagedData] = React.useState<object[]>([])

  const [pageData, setPageData] = React.useState<PageDataProps | null>(null)
  const [totalPageSize, setTotalPageSize] = React.useState<number | null>(null)

  const [tableHeight, setTableHeight] = React.useState<number | null>(0)
  const [rowHeight, setRowHeight] = React.useState<number>(50)
  const [rowWidth, setRowWidth] = React.useState<number>(100)
  const [lastScrollTop, setLastScrollTop] = React.useState<number>(0)
  const [virtualizedPageData, setVirtualizedPageData] =
    React.useState<VirtualizedPageDataProps>({
      currentPages: [0, 1],
      pageSize: null,
    })

  // 각 key 마다의 filter Data
  const [filterData, setFilterData] = React.useState<{
    [key: string]: FilterDataProps
  }>({})

  // 한 키만 들어갈 수 있으며 key 값을 가지고 있어서 필터 리셋 시킬때 사용한다
  const [sortData, setSortData] = React.useState<SortProps | null>(null)
  const [searchTextData, setSearchTextData] =
    React.useState<SearchTextProps | null>(null)
  const [searchSelectData, setSearchSelectData] =
    React.useState<SearchSelectProps | null>(null)
  const [searchDateData, setSearchDateData] =
    React.useState<SearchDateProps | null>(null)
  const [searchDurationDateData, setSearchDurationDateData] =
    React.useState<SearchDurationDateProps | null>(null)

  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const [hoverRowId, setHoverRowId] = React.useState<number | string | null>(
    null,
  )

  // 하나만 열리게 하기위해서
  const handleOpenFilter = (key: string) => {
    setFilterData((state) => {
      const convertData: { [key: string]: FilterDataProps } = {}
      if (state) {
        map(keys(state), (filterKey) => {
          convertData[filterKey] = {
            ...state[filterKey],
            sortValue: sortData?.key === key ? sortData.value : null,
            searchTextValue:
              searchTextData?.key === key ? searchTextData.value : null,
            searchSelectValue:
              searchSelectData?.key === key ? searchSelectData.value : null,
            searchDateValue:
              searchDateData?.key === key ? searchDateData.value : null,
            searchDurationDateValue:
              searchDurationDateData?.key === key
                ? searchDurationDateData.value
                : null,
            isOpen: filterKey === key,
          }
        })
      }

      if (!state?.[key]) {
        convertData[key] = {
          key: key,
          filterType: null,
          sortValue: null,
          searchTextValue: null,
          searchSelectValue: null,
          searchDateValue: null,
          searchDurationDateValue: null,
          isOpen: true,
        }
      }

      return convertData
    })
  }

  const handleFilterData = async (key: string, value: any) => {
    function asyncSetFilterData(): Promise<boolean> {
      return new Promise(function (resolve, reject) {
        setFilterData((state) => {
          return {
            ...state,
            [key]: { ...state[key], ...value },
          }
        })
        resolve(true)
      })
    }

    await asyncSetFilterData()
  }

  const handleSubmitFilter = (key: string, isReset: boolean = false) => {
    if (isReset) {
      setFilterData((state) => {
        const updateFilterData = {
          ...state,
          [key]: {
            ...state[key],
            sortValue: sortData?.key === key ? sortData.value : null,
            searchTextValue:
              searchTextData?.key === key ? searchTextData.value : null,
            searchSelectValue:
              searchSelectData?.key === key ? searchSelectData.value : null,
            searchDateValue:
              searchDateData?.key === key ? searchDateData.value : null,
            searchDurationDateValue:
              searchDurationDateData?.key === key
                ? searchDurationDateData.value
                : null,
          },
        }

        return updateFilterData
      })
    } else {
      setFilterData((prevFilterData) => {
        if (prevFilterData) {
          const keyData = prevFilterData[key]
          const convertData: { [key: string]: FilterDataProps } = {}
          map(keys(prevFilterData), (filterKey) => {
            if (filterKey === key) {
              convertData[filterKey] = {
                ...prevFilterData[filterKey],
                isOpen: false,
              }
            } else {
              convertData[filterKey] = {
                ...prevFilterData[filterKey],
                sortValue: sortData?.key === key ? sortData.value : null,
                searchTextValue:
                  searchTextData?.key === key ? searchTextData.value : null,
                searchSelectValue:
                  searchSelectData?.key === key ? searchSelectData.value : null,
                searchDateValue:
                  searchDateData?.key === key ? searchDateData.value : null,
                searchDurationDateValue:
                  searchDurationDateData?.key === key
                    ? searchDurationDateData.value
                    : null,
                isOpen: false,
              }
            }
          })

          if (keyData.sortValue) {
            setSortData({ key, value: keyData.sortValue })
          } else {
            if (!sortData || sortData.key === key) {
              setSortData(null)
            }
          }

          if (keyData.searchTextValue) {
            setSearchTextData({ key, value: keyData.searchTextValue })
          } else {
            if (!searchTextData || searchTextData.key === key) {
              setSearchTextData(null)
            }
          }

          if (keyData.searchSelectValue) {
            setSearchSelectData({ key, value: keyData.searchSelectValue })
          } else {
            if (!searchSelectData || searchSelectData.key === key) {
              setSearchSelectData(null)
            }
          }

          if (keyData.searchDateValue) {
            setSearchDateData({ key, value: keyData.searchDateValue })
          } else {
            if (!searchDateData || searchDateData.key === key) {
              setSearchDateData(null)
            }
          }

          if (
            keyData.searchDurationDateValue &&
            keyData.searchDurationDateValue.start &&
            keyData.searchDurationDateValue.end
          ) {
            setSearchDurationDateData({
              key,
              value: keyData.searchDurationDateValue,
            })
          } else {
            if (!searchDurationDateData || searchDurationDateData.key === key) {
              setSearchDurationDateData(null)
            }
          }
          return convertData
        } else {
          return prevFilterData
        }
      })
    }
  }

  const onClickPagination = (
    type: "prev" | "next" | "prevGroup" | "nextGroup" | "number",
    e: any,
    number: number | null = null,
  ) => {
    e?.preventDefault()
    if (pageData && totalPageSize) {
      const totalPageGroupSize = +ceil(totalPageSize / (pageGroupSize || 5))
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
                (pageGroupSize || 5) * (pageData.pageGroupCurrent - 1),
              pageGroupCurrent: pageData.pageGroupCurrent - 1,
            })
          }
          break
        case "nextGroup":
          if (pageData.pageGroupCurrent < totalPageGroupSize) {
            setPageData({
              ...pageData,
              currentPage:
                (pageGroupSize || 5) * (pageData.pageGroupCurrent + 1 - 1) + 1,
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

  const handlePageData = async () => {
    if (maxRow) {
      if (hasPagination) {
        // 버튼형
        setPageData({
          pageSize: +maxRow,
          currentPage: 1,
          pageGroupCurrent: 1,
        })
        dataFetchedRef.current = true
      } else {
        setVirtualizedPageData((state) => {
          return {
            ...state,
            pageSize: +maxRow + 2,
          }
        })
        dataFetchedRef.current = true
      }
    }
  }

  const paginateServerSide = async () => {
    const isInit = !dataFetchedRef.current
    if (maxRow && isServerSide && !isLoading) {
      let filterTextData = searchTextData ? [searchTextData] : []
      if (searchSelectData) {
        // 셀렉트 검색도 결국은 텍스트 검색임으로 같이 합쳐 준다
        const selectValue: any = searchSelectData.value
        filterTextData.push({
          key: searchSelectData.key,
          value: selectValue.value,
        })
      }

      if (hasPagination) {
        // 버튼형
        let page = 1
        let limit = +maxRow
        let filterData = null

        if (!isInit) {
          if (pageData) {
            const { currentPage, pageSize } = pageData
            page = currentPage
            limit = pageSize
            filterData = {
              sortData,
              searchTextData: filterTextData,
              dateData: searchDateData,
              durationData: searchDurationDateData,
            }
          }
        }

        setIsLoading(true)
        serverSideFn({
          page: page,
          limit: limit,
          filterData,
        })
          .then((data) => {
            if (data) {
              setTotalPageSize(ceil(data[totalKey || "total"] / (maxRow || 1)))
              setPagedData(
                map(data[dataKey || "data"], (row, i) => ({
                  ...row,
                  index: (page - 1) * limit + i,
                })),
              )
              if (isInit) {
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
              e,
            )
            setIsLoading(false)
          })
      } else if (virtualizedPageData) {
        const { pageSize, currentPages } = virtualizedPageData

        if (pageSize && currentPages) {
          // 스크롤
          const page = currentPages[1]
          const limit = pageSize
          const add = limit * currentPages.length - limit
          const filterData = {
            sortData,
            searchTextData: filterTextData,
            dateData: searchDateData,
            durationData: searchDurationDateData,
          }

          setIsLoading(true)
          serverSideFn({
            page: page,
            limit: limit,
            add: add,
            filterData,
          })
            .then((data) => {
              if (data) {
                setTotalPageSize(
                  ceil(data[totalKey || "total"] / (maxRow || 1)),
                )
                setPagedData(
                  map(data[dataKey || "data"], (row, i) => ({
                    ...row,
                    index: (page - 1) * limit + i,
                  })),
                )
                if (isInit) {
                  setVirtualizedPageData((state) => {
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
                "[Error] Table paging function is error named serverSideFn :: return resolve format is {[dataKey]:[], [totalKey]:0}",
                e,
              )
              setIsLoading(false)
            })
        }
      }
    }
  }

  const paginate = (items: object[] = []) => {
    let data = items

    // 글자검색
    if (searchTextData) {
      data = filter(items, (item: any) => {
        const itemValue = item[searchTextData.key]
        const value =
          itemValue && typeof itemValue === "object"
            ? itemValue.value
            : itemValue
        if (value.indexOf(searchTextData.value || "") > -1) {
          return true
        } else {
          return false
        }
      })
    }

    // 드롭박스 필터
    if (searchSelectData) {
      data = filter(data, (item: any) => {
        const itemValue = item[searchSelectData.key]
        const value =
          itemValue && typeof itemValue === "object"
            ? itemValue.value
            : itemValue

        const searchSelectDataValue: any = searchSelectData.value
        if (String(value) === String(searchSelectDataValue.value)) {
          return true
        } else {
          return false
        }
      })
    }

    // 기간 필터
    if (searchDateData) {
      data = filter(data, (item: any) => {
        const itemValue = item[searchDateData.key]
        const value = itemValue
          ? isDate(itemValue)
            ? new Date(itemValue)
            : new Date(itemValue.value)
          : itemValue

        const searchDateDataValue: any = searchDateData.value

        if (
          value?.getTime() === new Date(searchDateDataValue.value).getTime()
        ) {
          return true
        } else {
          return false
        }
      })
    }

    // 기간 필터
    if (searchDurationDateData) {
      data = filter(data, (item: any) => {
        const itemValue = item[searchDurationDateData.key]
        const value =
          itemValue && typeof itemValue === "object"
            ? isDate(itemValue)
              ? new Date(itemValue)
              : new Date(itemValue.value)
            : itemValue

        const searchDateDataValue: any = searchDurationDateData.value
        const start: number | undefined = searchDateDataValue.start
          ? new Date(searchDateDataValue.start).getTime()
          : undefined
        const end: number | undefined = searchDateDataValue.end
          ? new Date(searchDateDataValue.end).getTime()
          : undefined

        if (
          start &&
          end &&
          value?.getTime() > start &&
          value?.getTime() < end
        ) {
          return true
        } else {
          return false
        }
      })
    }

    // 소팅
    if (sortData) {
      const { key, value } = sortData
      if (value) {
        const ascData = data.slice().sort((a: any, b: any) => {
          let aVal = String(a[key])
          let bVal = String(b[key])

          if (typeof a[key] === "object") {
            if (isDate(a[key])) {
              aVal = String(new Date(a[key]).getTime())
            } else {
              aVal = String(a[key].value)
            }
          }

          if (typeof b[key] === "object") {
            if (isDate(b[key])) {
              bVal = String(new Date(b[key]).getTime())
            } else {
              bVal = String(b[key].value)
            }
          }

          return aVal.localeCompare(bVal, undefined, { numeric: true })
        })
        if (value === "asc") {
          data = [...ascData]
        } else if (value === "desc") {
          data = [...ascData.reverse()]
        } else {
          data = [...data]
        }
      }
    }

    const newTotalPage = ceil(data.length / (maxRow || 1))
    if (newTotalPage !== totalPageSize) {
      setTotalPageSize(newTotalPage)
    }

    if (hasPagination && pageData) {
      const pageSize = pageData?.pageSize
      // 자를 배열의 시작점
      const startIndex = (pageData?.currentPage - 1) * pageSize

      const chainableFunctions = {
        slice,
        take,
        // value,
      }

      const chainItems = (items: object[]) => {
        let value = items
        const wrapper = {
          ...mapValues(chainableFunctions, (f) => (...args: any) => {
            // lodash always puts input as the first argument
            value = f(value, ...args)
            return wrapper
          }),
          value: () => value,
        }
        return wrapper
      }

      return chainItems(data)
        .slice(startIndex) // 시작점부터 배열을 자르되
        .take(pageSize) // pageSize 만큰 배열을 가지고
        .value() // lodash wrapper 객체를 regular 배열로 변환
    } else if (virtualizedPageData) {
      /**
       * virtualized_4 || init. 스크롤 위치에 맞는 데이터로 랜더
       * 조건에 맞는 virtualizedPageData.pageSize 갯수 이외의 element 표시하지 않음
       */
      const { pageSize, currentPages } = virtualizedPageData
      if (pageSize) {
        const itemsToSelect = pageSize * currentPages.length
        const startIndex = currentPages[0] * pageSize
        const endIndex = startIndex + itemsToSelect
        const toRender = slice(data, startIndex, endIndex)

        return toRender
      }
    } else {
      return data
    }
  }

  const handleScrollCloneTable = async (
    e: React.UIEvent<HTMLTableSectionElement, UIEvent>,
  ) => {
    const container = e.target as HTMLElement
    if (tbodyEl.current) {
      tbodyEl.current.scrollTop = container.scrollTop
    }
  }

  const virtualizedTable = async (
    e: React.UIEvent<HTMLTableSectionElement, UIEvent>,
  ) => {
    const container = e.target as HTMLElement
    const scrollTop = container.scrollTop
    const { currentPages, pageSize } = virtualizedPageData
    let direction = "down"

    if (virtualizedPageData && lastScrollTop > scrollTop) {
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

      // row height : default 50
      const segment = rowHeight || 50
      // console.log(segment, container.offsetHeight)

      // row 두개 스크롤 되면 위 내용 불러오기
      const upperThreshold = segment * 2
      // row 페이지 사이즈 -1 만큼 스크롤 되면 아래 내용 불러오기
      const lowerThreshold = segment * (pageSize || 10) + segment
      const scrollHeight = segment * (pageSize || 10)

      // console.log(
      //   "2, :::: ",
      //   "direction",
      //   direction,
      //   "scrollTop",
      //   scrollTop,
      //   "scrollHeight",
      //   scrollHeight,
      //   lowerThreshold,
      //   upperThreshold
      // )

      if (
        direction === "down" &&
        scrollTop > lowerThreshold &&
        !(scrollTop - scrollHeight < upperThreshold - 1)
      ) {
        if (!isLoading) {
          setVirtualizedPageData({
            ...virtualizedPageData,
            currentPages: [currentPages[0] + 1, currentPages[1] + 1],
          })
        }
        repositionByAnchor(container, anchor, direction, segment)
      } else if (direction === "up" && scrollTop < upperThreshold) {
        if (!isLoading) {
          setVirtualizedPageData({
            ...virtualizedPageData,
            currentPages: [currentPages[0] - 1, currentPages[1] - 1],
          })
        }
        repositionByAnchor(container, anchor, direction, segment)
      }
    }
  }

  /**
   * virtualized_3. get anchor
   * anchor : 스크롤 기준점이 되며, 표시되는 tr 위 바로전 tr(스크롤되어 보이지 않는 리스트중 가장 마지막)
   */
  const getAnchorElementData = (
    el: HTMLElement,
  ): Promise<{
    id: string | null | undefined
    offset: number | null
  }> => {
    return new Promise(function (resolve, reject) {
      const scrollTop = el.scrollTop
      const elements = el.querySelectorAll("tr")

      const anchor: HTMLElement | undefined = find(elements, (item) => {
        if (item.offsetTop >= scrollTop) {
          return true
        } else {
          return false
        }
      })

      // console.log(
      //   "1, :::: ",
      //   el.scrollTop,
      //   anchor,
      //   anchor ? scrollTop - anchor?.offsetTop : null
      // )

      resolve({
        id: anchor?.getAttribute("id"),
        offset: anchor ? scrollTop - anchor.offsetTop : null,
      })
    })
  }

  /**
   * virtualized_5. 스크롤 포지션 재조정
   */
  const repositionByAnchor = (
    container: HTMLElement,
    anchor: {
      id: string | null | undefined
      offset: number | null
    },
    direction: String,
    segment: number,
  ) => {
    const el = container.querySelector(`#${anchor.id}`) as HTMLElement
    // up 일때 너무 빠르면 el.offsetTop 못찾고 0으로 오는 이슈가 있어서 최소값(upperThreshold 값) 지정
    const offsetTop =
      direction === "down" ? el.offsetTop : el.offsetTop || segment * 2

    // console.log("3, :::: ", anchor)
    if (anchor.offset) {
      const position = offsetTop + anchor.offset
      container.scroll(0, position ? position : offsetTop)
    }
  }

  const getDefaultColWidth = () => {
    const hasWidthCols: number[] = []
    map(
      convertedHeaders,
      (col: HeaderProps) => col.width && hasWidthCols.push(+col.width),
    )

    const fixedWidth = sum(hasWidthCols)
    const defaultWidth =
      (rowWidth - fixedWidth) / (convertedHeaders.length - hasWidthCols.length)
    //isScrollX 일때는 테이블 넓이가 fit-content 상태임으로 scrollXColumnMinWidth(default:120) 값으로 세팅
    return isScrollX ? scrollXColumnMinWidth : defaultWidth
  }

  React.useEffect(() => {
    // cleanup
    // return () => {
    //   if (mouseEnterResetTimer.current !== null) {
    //     window.clearTimeout(mouseEnterResetTimer.current)
    //   }
    // }
  }, [])

  // 1-1. set init headers
  React.useEffect(() => {
    const visibleHeaderData: any[] = filter(
      headers,
      (item) => !item.isDisabled && item.key,
    )
    const sortHeaderData: any[] = [
      ...filter(visibleHeaderData, (item) => item.isFixed),
      ...filter(visibleHeaderData, (item) => !item.isFixed),
    ]
    const renderHeaderData: any[] = getRenderCols(sortHeaderData)

    setInitHeaders(sortHeaderData)
    setConvertedHeaders(renderHeaderData)
  }, [headers])

  // server-side 1. SET pageData -> useEffect [pageData] 를 통해 paginateServerSide 실행
  React.useEffect(() => {
    if (isServerSide) {
      dataFetchedRef.current = false
      handlePageData()
    }
  }, [maxRow, isServerSide])

  React.useEffect(() => {
    if (isReset) {
      if (pageData && totalPageSize) {
        onClickPagination("number", null, 1)
      } else {
        // 스크롤 페이징 시에도 페이지 리셋 및 스크롤 리셋 하도록
        setVirtualizedPageData((state: VirtualizedPageDataProps | any) => {
          return {
            ...state,
            currentPages: [0, 1],
          }
        })

        if (resetScrollTimer.current !== null) {
          window.clearTimeout(resetScrollTimer.current)
          resetScrollTimer.current = null
        }

        // 실행되는 순서를 뒤로 미루기 위해서 timeout추가 :: 태스크 큐로 callback을 넘겨주면서 태스크를 분산
        resetScrollTimer.current = window.setTimeout(() => {
          tbodyEl.current?.scroll(0, 0)
          // -> 이후에 스크롤 이벤트로 가서 setLastScrollTop(0) 됨
        }, 0)
      }
    }
  }, [isReset])

  // 1-2. set init data
  // 서버사이드 일때는 data 가 null 이다
  React.useEffect(() => {
    // set init data
    if (data) {
      dataFetchedRef.current = false
      const setIndex: object[] = data.map((item: object, index: number) => {
        return { ...item, index: index }
      })
      setInitData(() => {
        dataFetchedRef.current = true
        return setIndex
      })
    }
  }, [data])

  // 2. set page data
  // init data 가 완료되면 진행
  // max row 도 없으면 전체 데이터 바로 set paged data
  // 서버사이드 일때는 initData 를 사용하지 않는다
  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (initData) {
      if (maxRow) {
        const totalPageSize: number = +ceil(initData.length / maxRow)
        if (hasPagination) {
          // 버튼식
          setPageData({
            pageSize: +maxRow,
            currentPage: 1,
            pageGroupCurrent: 1,
          })
        } else {
          // 스크롤 페이징
          setVirtualizedPageData((state) => {
            return {
              ...state,
              pageSize: maxRow + 2,
            }
          })
        }
        setTotalPageSize(totalPageSize)
      } else {
        setPagedData(initData)
      }
    }
  }, [initData, maxRow, hasPagination])

  // 3. set paged data
  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    isServerSide
      ? paginateServerSide()
      : setPagedData(paginate(initData) || initData)
  }, [pageData, virtualizedPageData])

  // 현재페이지만 리셋
  React.useEffect(() => {
    if (!isReset && isResetCurrentPage) {
      if (!dataFetchedRef.current) return
      isServerSide
        ? paginateServerSide()
        : setPagedData(paginate(initData) || initData)
    }
  }, [isResetCurrentPage])

  // 4. handles search
  // 검색 시 결과 데이터 길이가 다름으로 페이징이 달라진다 -> Reset page data
  // 버튼형 소팅 시 페이지 유지하려면 아래 주석 해제 하여 따로 분리
  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (hasPagination) {
      setPageData((state: PageDataProps | any) => {
        return {
          ...state,
          currentPage: 1,
          pageGroupCurrent: 1,
        }
      })
    } else {
      setVirtualizedPageData((state: VirtualizedPageDataProps | any) => {
        return {
          ...state,
          currentPages: [0, 1],
        }
      })

      if (resetScrollTimer.current !== null) {
        window.clearTimeout(resetScrollTimer.current)
        resetScrollTimer.current = null
      }

      // 실행되는 순서를 뒤로 미루기 위해서 timeout추가 :: 태스크 큐로 callback을 넘겨주면서 태스크를 분산
      resetScrollTimer.current = window.setTimeout(() => {
        tbodyEl.current?.scroll(0, 0)
        // -> 이후에 스크롤 이벤트로 가서 setLastScrollTop(0) 됨
      }, 0)
    }
  }, [
    sortData,
    searchTextData,
    searchSelectData,
    searchDateData,
    searchDurationDateData,
    hasPagination,
  ])

  React.useEffect(() => {
    // console.log("2. width : ", width)
    if (width > 0 && rowEl.current && tbodyEl.current) {
      let headerRowHeight = hasGroupHeader
        ? rowEl.current.clientHeight - (hasGroupHeader - 1)
        : rowEl.current.clientHeight
      setRowHeight(
        hasGroupHeader && headerRowHeight > 50
          ? headerRowHeight / hasGroupHeader
          : headerRowHeight,
      )
      // console.log("3. rowWidth : ", tbodyEl.current.clientWidth)
      setRowWidth(tbodyEl.current.clientWidth)
    }
  }, [width, hasGroupHeader])

  React.useEffect(() => {
    let _tableHeight: number | null = null

    if (isShowNodata) {
      if (maxRow) {
        if (pagedData.length > 0) {
          _tableHeight = isFitHeight
            ? pagedData.length < maxRow
              ? round(rowHeight, 2) * pagedData.length
              : round(rowHeight, 2) * maxRow
            : round(rowHeight, 2) * maxRow
        } else {
          _tableHeight = 0
        }
      } else {
        if (hasPagination && isFitHeight) {
          _tableHeight = round(rowHeight, 2) * pagedData.length
        }
      }
    } else {
      if (maxRow) {
        _tableHeight = isFitHeight
          ? pagedData.length < maxRow
            ? round(rowHeight, 2) * pagedData.length
            : round(rowHeight, 2) * maxRow
          : round(rowHeight, 2) * maxRow
      } else {
        if (hasPagination && isFitHeight) {
          _tableHeight = round(rowHeight, 2) * pagedData.length
        }
      }
    }

    setTableHeight(_tableHeight)
  }, [isShowNodata, maxRow, pagedData, isFitHeight, rowHeight, hasPagination])

  const renderFilter = (
    key: string,
    filterType: string | undefined,
    thisFilterData: FilterDataProps,
    filterPlaceholder: string | undefined,
    filterConvertFn: (value: string | undefined) => void,
    options: ItemProps[] | [] = [],
    dateFormat: "day" | "month" | "year" | "time" | null,
    isLeft: boolean,
    isRight: boolean,
  ) => {
    return (
      <div
        className={classname(
          "filter_container",
          thisFilterData?.isOpen ? "isOpen" : "",
          isLeft && "left",
          isRight && "right",
        )}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <div className="filter_wrap">
          <span className="filter_type">{common["sort"][locale || "ko"]}</span>
          <div
            className="sort_button_wrap"
            // style={{ gap: locale === "ko" ? 0 : "8px" }}
          >
            <Button
              size="md"
              theme={theme}
              type={thisFilterData?.sortValue === "asc" ? "primary" : "line"}
              className="filter_btn"
              onClick={() => {
                handleFilterData(key, {
                  sortValue: thisFilterData?.sortValue === "asc" ? null : "asc",
                })
              }}
              style={locale === "ko" ? {} : { minWidth: "120px" }}
            >
              <span className="filter_btn_span">
                {common["ascending"][locale || "ko"]}
                <Icon
                  id="asc24"
                  width={18}
                  height={18}
                  viewBox={"0 0 24 24"}
                  fill={thisFilterData?.sortValue === "asc" ? "#ffffff" : null}
                />
              </span>
            </Button>
            <Button
              size="md"
              theme={theme}
              type={thisFilterData?.sortValue === "desc" ? "primary" : "line"}
              className="filter_btn"
              onClick={() => {
                handleFilterData(key, {
                  sortValue:
                    thisFilterData?.sortValue === "desc" ? null : "desc",
                })
              }}
              style={locale === "ko" ? {} : { minWidth: "120px" }}
            >
              <span className="filter_btn_span">
                {common["descending"][locale || "ko"]}
                <Icon
                  id="desc24"
                  width={18}
                  height={18}
                  viewBox={"0 0 24 24"}
                  fill={thisFilterData?.sortValue === "desc" ? "#ffffff" : null}
                />
              </span>
            </Button>
          </div>
        </div>
        {filterType === "select" ? (
          <div className="filter_wrap">
            <span className="filter_type">
              {common["search_criteria"][locale || "ko"]}
            </span>
            <Select
              isServerSide={false}
              placeholder={common["please_choose"][locale || "ko"]}
              theme={theme}
              value={thisFilterData?.searchSelectValue || null}
              options={options}
              type="search"
              onChange={(item) => {
                handleFilterData(key, {
                  searchSelectValue: item,
                })
              }}
            />
          </div>
        ) : filterType === "duration" ? (
          <div className="filter_wrap">
            <span className="filter_type">
              {common["search_date"][locale || "ko"]}
            </span>
            <DurationDatepicker
              forFilter
              left={isLeft ? 0 : "auto"}
              right={isRight ? 0 : "auto"}
              onChange={(start, end) => {
                handleFilterData(key, {
                  searchDurationDateValue: { start, end },
                })
              }}
              startDate={
                thisFilterData?.searchDurationDateValue?.start || undefined
              }
              endDate={
                thisFilterData?.searchDurationDateValue?.end || undefined
              }
              locale={locale}
              type={dateFormat || "time"}
            />
          </div>
        ) : filterType === "date" ? (
          <div className="filter_wrap">
            <span className="filter_type">
              {common["search_date"][locale || "ko"]}
            </span>
            <Datepicker
              left={isLeft ? 0 : "auto"}
              right={isRight ? 0 : "auto"}
              onChange={(date) => {
                handleFilterData(key, {
                  searchDateValue: date,
                })
              }}
              date={thisFilterData?.searchDateValue || undefined}
              locale={locale}
              type={dateFormat || "time"}
              style={{ width: "100%" }}
            />
          </div>
        ) : filterType !== "sort" ? (
          <div className="filter_wrap">
            <span className="filter_type">
              {common["search"][locale || "ko"]}
            </span>
            <Input
              theme={theme}
              size="md"
              placeholder={
                filterPlaceholder ||
                common["enter_search_terms"][locale || "ko"]
              }
              type="search"
              value={thisFilterData?.searchTextValue || ""}
              onChange={({ value }) =>
                handleFilterData(key, {
                  searchTextValue: filterConvertFn(value),
                })
              }
            />
          </div>
        ) : (
          ""
        )}
        <div
          className={classname(
            "submit_btns_wrap",
            filterType === "sort" && "filter_only_sort",
          )}
        >
          <Button
            size="md"
            theme={theme}
            type="line"
            className="filter_btn"
            onClick={() => handleSubmitFilter(key, true)}
          >
            {common["reset"][locale || "ko"]}
          </Button>
          <Button
            size="md"
            theme={theme}
            type="primary"
            className="filter_btn"
            onClick={() => handleSubmitFilter(key)}
          >
            {common["application"][locale || "ko"]}
          </Button>
        </div>
      </div>
    )
  }

  const renderHeaders = React.useMemo(() => {
    if (!isEmpty(initHeaders)) {
      // 고정열이 있을경우 헤더 왼쪽부터의 포지션값
      let totalFixedColumnLeft: number = 0
      const defaultWidth = getDefaultColWidth()

      const renderTh = (
        thData: any,
        searchKey: string,
        index: any,
        thWidth: number | null,
      ) => {
        const thisFilterData = filterData[searchKey] || null
        let iconId: string | null = thisFilterData?.sortValue || null
        if (hasSearch) {
          iconId = "filter"
        }

        const isFiltering =
          sortData?.key === searchKey ||
          searchTextData?.key === searchKey ||
          searchSelectData?.key === searchKey ||
          searchDateData?.key === searchKey ||
          searchDurationDateData?.key === searchKey

        let options: ItemProps[] = []
        let dateFormat: "day" | "month" | "year" | "time" | null = null
        if (thData?.filterType === "select") {
          options = thData?.filterOptions
        }
        if (
          thData?.filterType === "date" ||
          thData?.filterType === "duration"
        ) {
          dateFormat = thData?.dateFormat
        }

        return (
          <>
            <div
              className={classname("th_container", thData?.align || "center")}
              style={{
                width: isNil(thWidth) ? "auto" : `${thWidth}px`,
                ...(thData?.children && { padding: 0 }),
              }}
            >
              {!thData?.children && thData?.filterType !== "none" ? (
                <>
                  <span
                    className={classname(
                      "th_wrap",
                      (thisFilterData?.isOpen || isFiltering) && "active",
                    )}
                    onClick={(e) => {
                      if (hasSearch) {
                        // 필터 툴팁 오픈
                        if (thisFilterData?.isOpen) {
                          handleFilterData(searchKey, { isOpen: false })
                        } else {
                          handleOpenFilter(searchKey)
                        }
                      } else {
                        // th 에서 직접 정렬 (소팅만 가능)
                        let type: "asc" | "desc" | null = "asc"
                        if (thisFilterData?.sortValue === "asc") {
                          type = "desc"
                        } else if (thisFilterData?.sortValue === "desc") {
                          type = null
                        }
                        handleFilterData(searchKey, { sortValue: type })
                        setSortData({ key: searchKey, value: type })
                      }
                    }}
                  >
                    {thData?.title}
                    {iconId && (
                      <Icon
                        id={iconId + "24"}
                        width={18}
                        height={18}
                        viewBox={"0 0 24 24"}
                        fill={
                          thisFilterData?.isOpen || isFiltering
                            ? "var(--primary-100)"
                            : "var(--grey-40)"
                        }
                      />
                    )}
                  </span>
                </>
              ) : thData?.children ? (
                <div className="sub_th_container">
                  <div className="group_name">{thData?.title}</div>
                  <div className="sub_th_wrap">
                    {map(thData.children, (subTh, subIndex) => {
                      const subSearchKey = subTh?.searchKey || subTh.key

                      const thWidth = subTh?.width
                        ? subTh?.width
                        : subTh?.children
                        ? null
                        : defaultWidth

                      return (
                        <div
                          key={subIndex}
                          className={classname(searchKey, "sub_th")}
                        >
                          {renderTh(subTh, subSearchKey, subIndex, thWidth)}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                thData?.title
              )}
            </div>
            {thisFilterData?.isOpen &&
              renderFilter(
                searchKey,
                thData?.filterType,
                thisFilterData,
                thData?.filterPlaceholder,
                thData?.filterConvertFn
                  ? thData.filterConvertFn
                  : (value) => value,
                options,
                dateFormat,
                thData?.isLeft ? thData.isLeft : index === 0,
                thData?.isRight ? thData.isRight : index === keyList.length - 1,
              )}
          </>
        )
      }

      const keyList = map(initHeaders, (item) => item.key)
      return map(keyList, (key, index) => {
        const thData = find(initHeaders, { key })
        const searchKey = thData?.searchKey || key
        const isFixedColumn = !hasGroupHeader && thData?.isFixed
        const thLeft = totalFixedColumnLeft

        // let thWidth: string = "auto"
        // if (thData?.width) {
        //   totalFixedColumnLeft = totalFixedColumnLeft + thData.width
        //   thWidth = `${thData.width}px`
        // } else {
        //   if (thData?.children) {
        //   } else {
        //     totalFixedColumnLeft = totalFixedColumnLeft + defaultWidth
        //     thWidth = `${defaultWidth}px`
        //   }
        // }

        let thWidth: number | null = null
        if (thData?.width) {
          totalFixedColumnLeft = totalFixedColumnLeft + thData.width
          thWidth = thData.width
        } else {
          if (thData?.children) {
          } else {
            totalFixedColumnLeft = totalFixedColumnLeft + defaultWidth
            thWidth = defaultWidth
          }
        }

        return (
          <th
            key={index}
            className={classname(searchKey, isFixedColumn && "fixed_column")}
            style={{
              // width: isNil(thWidth) ? "auto" : `${thWidth}px`,
              ...(isFixedColumn && { left: thLeft + "px" }),
            }}
          >
            {renderTh(thData, searchKey, index, thWidth)}
          </th>
        )
      })
    }
  }, [
    initHeaders,
    filterData,
    sortData,
    searchTextData,
    searchSelectData,
    searchDateData,
    searchDurationDateData,
    rowWidth,
    locale,
    hasGroupHeader,
    isScrollX,
  ])

  const renderRows = React.useMemo(() => {
    if (initHeaders && !isLoading) {
      const hasOnMouseEnter =
        !hasGroupHeader &&
        isScrollX &&
        find(convertedHeaders, { isFixed: true })

      const defaultWidth = getDefaultColWidth()
      const dataTr: any[] = map(pagedData, (row: any) => {
        const keyList: string[] = map(convertedHeaders, (th) => th.key)
        const rowId =
          typeof row[primaryKey || "index"] === "object"
            ? row[primaryKey || "index"].value
            : row[primaryKey || "index"]

        let myCustomRowStyle: any = {}
        if (!isNil(customRowIdList)) {
          if (isArray(customRowIdList)) {
            myCustomRowStyle =
              indexOf(customRowIdList, rowId) > -1 ? customRowStyle || {} : {}
          } else {
            myCustomRowStyle = customRowIdList[rowId]
              ? customRowStyle
                ? customRowStyle[customRowIdList[rowId]]
                : {}
              : {}
          }
        }

        return (
          <tr
            onMouseEnter={(e) => {
              if (hasOnMouseEnter) {
                setHoverRowId(rowId)
                // // debounce 처리
                // if (mouseEnterResetTimer.current !== null) {
                //   // 계속 액션중임으로 타이머리셋하고 새로 등록
                //   window.clearTimeout(mouseEnterResetTimer.current)
                //   mouseEnterResetTimer.current = null
                // }
                // mouseEnterResetTimer.current = window.setTimeout(() => {
                //   setHoverRowId(rowId)
                // }, 100)
              }
            }}
            id={`tr_${rowId}`}
            key={`tr_${rowId}`}
            onClick={(e) =>
              clickRow && clickRow(isReturnTotalRowData ? row : rowId)
            }
            className={classname(
              hasGroupHeader && "border_r",
              hoverRowId === rowId && "hover",
            )}
            style={myCustomRowStyle}
          >
            {map(keyList, (key: string, tdIndex) => {
              const colData = find(convertedHeaders, { key })
              const isFixedColumn = !hasGroupHeader && colData?.isFixed
              if (key === "checkbox") {
                return (
                  <td
                    key={tdIndex}
                    className={classname(
                      key,
                      colData?.align || "center",
                      isFixedColumn && "fixed_column",
                    )}
                  >
                    <div
                      className="td_contents"
                      style={{
                        width: colData?.width ? colData?.width : defaultWidth,
                      }}
                    >
                      <Checkbox
                        theme={theme}
                        id={"checkbox_" + rowId}
                        checked={indexOf(checkedIdList || [], rowId) > -1}
                        key={tdIndex}
                        onClick={() => clickRow && clickRow(rowId)}
                      />
                    </div>
                  </td>
                )
              } else {
                const value =
                  row[key] && typeof row[key] === "object"
                    ? row[key].value
                    : row[key]
                const color =
                  row[key] && typeof row[key] === "object"
                    ? row[key].color
                    : null
                const background =
                  row[key] && typeof row[key] === "object"
                    ? row[key].background
                    : null
                const title =
                  value || value === 0
                    ? typeof value === "object"
                      ? ""
                      : value
                    : ""
                if (colData) {
                  return (
                    <td
                      key={tdIndex}
                      className={classname(
                        key,
                        colData.align || "center",
                        isFixedColumn && "fixed_column",
                      )}
                      title={isShowTitleTooltip ? title : ""}
                    >
                      <div
                        className="td_contents"
                        style={{
                          color: color || "",
                          background: background || "",
                          width: colData.width || defaultWidth,
                        }}
                      >
                        <span
                          style={{
                            padding:
                              colData?.align === "left" ||
                              colData?.align === "right"
                                ? "0 8px"
                                : 0,
                          }}
                        >
                          {value || value === 0 ? value : "-"}
                        </span>
                      </div>
                    </td>
                  )
                }
              }
            })}
          </tr>
        )
      })

      let emptyTr: object[] = []
      if (maxRow && !isFitHeight) {
        const emptyRowKeys: string[] = map(convertedHeaders, (th) => th.key)
        emptyTr = map(range(maxRow - pagedData.length, 0, -1), (row) => {
          return (
            <tr
              id={`empty_row_${row}`}
              className={classname("empty_row", hasGroupHeader && "border_r")}
              key={`empty_row_${row}`}
            >
              {map(emptyRowKeys, (key, tdIndex) => {
                const colData = find(convertedHeaders, { key })
                const isFixedColumn = !hasGroupHeader && colData?.isFixed
                if (colData || (!colData && key === "checkbox")) {
                  return (
                    <td
                      title=""
                      key={tdIndex}
                      className={classname(
                        key,
                        colData?.align || "center",
                        isFixedColumn && "fixed_column",
                      )}
                      style={{
                        width: colData?.width || defaultWidth,
                      }}
                    ></td>
                  )
                }
              })}
            </tr>
          )
        })
      }
      return [...dataTr, ...emptyTr]
    }
  }, [
    initHeaders,
    convertedHeaders,
    pagedData,
    primaryKey,
    checkedIdList,
    customRowStyle,
    customRowIdList,
    rowWidth,
    hoverRowId,
    hasGroupHeader,
    isScrollX,
  ])

  const renderPagination = React.useMemo(() => {
    if (totalPageSize && pageData) {
      return (
        <div className="page_container">
          <div className="page_wrap">
            <a
              className="arrow_btn"
              onClick={(e) => onClickPagination("prevGroup", e)}
            >
              <Icon
                id="arrowLeft24"
                viewBox={"0 0 24 24"}
                fill={
                  pageData.pageGroupCurrent === 1
                    ? "var(--grey-20)"
                    : "var(--grey-50)"
                }
              />
            </a>
            {map(
              range(1, pageGroupSize ? pageGroupSize + 1 : 6, 1),
              (index) => {
                const page =
                  index +
                  (+pageData.pageGroupCurrent - 1) * (pageGroupSize || 5)

                if (page < totalPageSize + 1) {
                  return (
                    <span className="page_btn_wrap" key={index}>
                      <a
                        className={classname(
                          "page_btn",
                          +pageData.currentPage === page ? "active" : "",
                        )}
                        onClick={(e) => onClickPagination("number", e, page)}
                      >
                        {page}
                      </a>
                    </span>
                  )
                }
              },
            )}

            <a
              className="arrow_btn"
              onClick={(e) => onClickPagination("nextGroup", e)}
            >
              <Icon
                id="arrowRight24"
                viewBox={"0 0 24 24"}
                fill={
                  pageData.pageGroupCurrent ===
                  +ceil(totalPageSize / (pageGroupSize || 5))
                    ? "var(--grey-20)"
                    : "var(--grey-50)"
                }
              />
            </a>
          </div>
        </div>
      )
    }
  }, [totalPageSize, pageData, pageGroupSize])

  return (
    <div
      className={classname(
        "table_container",
        theme || "xg",
        size || "lg",
        className,
      )}
      style={csStyle}
      id={id}
    >
      <div className={classname(isScrollX && "table_scroll_wrap")}>
        <table>
          <thead>
            <tr
              ref={rowEl}
              className={classname(
                hasGroupHeader && "border_r",
                isScrollX &&
                  find(initHeaders, { isFixed: true }) &&
                  "table_layout_fixed",
                !(pagedData.length > 0) && isShowNodata && "fixed_header",
              )}
            >
              {renderHeaders}
            </tr>
          </thead>
          {isShowNodata ? (
            <tbody
              ref={tbodyEl}
              onScroll={(e) => virtualizedTable(e)}
              style={!isNil(tableHeight) ? { height: tableHeight + "px" } : {}}
            >
              {renderRows}
            </tbody>
          ) : (
            <tbody
              ref={tbodyEl}
              onScroll={(e) => virtualizedTable(e)}
              style={!isNil(tableHeight) ? { height: tableHeight + "px" } : {}}
            >
              {renderRows}
            </tbody>
          )}
        </table>

        {!hasGroupHeader &&
          pagedData.length > 0 &&
          isScrollX &&
          find(initHeaders, { isFixed: true }) && (
            <table className="clone_table">
              {isShowNodata ? (
                <tbody
                  ref={cloneTableTbodyEl}
                  onScroll={(e) => handleScrollCloneTable(e)}
                  style={
                    !isNil(tableHeight) ? { height: tableHeight + "px" } : {}
                  }
                  onMouseLeave={(e) => setHoverRowId(null)}
                >
                  {renderRows}
                </tbody>
              ) : (
                <tbody
                  ref={cloneTableTbodyEl}
                  onScroll={(e) => handleScrollCloneTable(e)}
                  style={
                    !isNil(tableHeight) ? { height: tableHeight + "px" } : {}
                  }
                  onMouseLeave={(e) => setHoverRowId(null)}
                >
                  {renderRows}
                </tbody>
              )}
            </table>
          )}

        {!(pagedData.length > 0) && isShowNodata && (
          <div
            className="flex_column flex_grow center no_data"
            style={
              maxRow
                ? { height: round(rowHeight, 2) * maxRow + "px" }
                : noDataView
                ? {}
                : { height: round(rowHeight, 2) * 10 + "px" }
            }
          >
            {noDataView || (
              <>
                <Icon
                  id="notice6353"
                  width={63}
                  height={53}
                  viewBox="0 0 63 53"
                />
                <span>{common["no_data_found"][locale || "ko"]}</span>
              </>
            )}
          </div>
        )}
        {/* {isLoading && (
          <div className="loading">
            <Loader />
          </div>
        )} */}
      </div>
      {hasPagination && renderPagination}
    </div>
  )
}
