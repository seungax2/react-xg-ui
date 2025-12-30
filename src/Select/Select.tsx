import React, { CSSProperties } from "react"
import classname from "classnames"
import { filter, find, isEmpty, join, map, split } from "lodash-es"
import { Icon } from "../Icon"
import { Checkbox } from "../Checkbox"
import { useWindowSize, convertViewPointPx } from "../const"
import { common } from "../locale/resouces"
import { List } from "../List"

import "./Select.scss"

type ServersideFnProps = {
  limit: number
  page: number
  add?: number
  [key: string]: any
}
type ResponseProps = {
  [key: string]: any
}
type ItemProps = { name: string; value: any; [key: string]: any }
type SelectCommonProps = {
  id?: string
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  style?: CSSProperties
  onChange: (item: ItemProps | ItemProps[] | null) => void
  type?: "search" | "default"
  className?: string
  placeholder?: string | undefined
  value?: ItemProps | null | any
  maxRow?: number
  isMulti?: boolean
  left?: number | string
  right?: number | string
  bottom?: number | string
  top?: number | string
  isState?: "error" | undefined
  errorMessage?: string | undefined
  locale?: "ko" | "en"
  // 전체 옵션을 맨 상단에 넣어준다 (**스크롤페이징일때 하는걸 권장 / isMulti 일때는 지원하지 않음)
  // 단순 리스트일때도 나오지만 고정되지 않고 같이 스크롤 됨
  hasAll?: boolean
}

interface ServerSideProps extends SelectCommonProps {
  isServerSide: true
  options: null
  // isMulti: false
  serverSideFn: (props: ServersideFnProps) => Promise<ResponseProps>
  dataKey?: string | "data"
  totalKey?: string | "total"
  searchDataObjectName?: string | "searchTextData"
  searchTextKey?: string | "name"
}
interface LocalSideProps extends SelectCommonProps {
  isServerSide?: false
  options: ItemProps[]
  serverSideFn?: null
  dataKey?: undefined
  totalKey?: undefined
  searchDataObjectName?: undefined
  searchTextKey?: undefined
}
type SelectProps = ServerSideProps | LocalSideProps

export default function Select({
  id,
  viewType = "web",
  theme = "xg",
  size = "md",
  options,
  onChange = () => {},
  style,
  type,
  className,
  placeholder = "선택해주세요.",
  value,
  maxRow = 5,
  isMulti = false,
  left,
  right,
  bottom,
  top,
  isState,
  errorMessage,
  locale = "ko",
  hasAll = false,
  isServerSide = false,
  serverSideFn = null,
  dataKey = undefined,
  totalKey = undefined,
  searchDataObjectName = undefined,
  searchTextKey = undefined,
}: SelectProps) {
  const dataFetchedRef = React.useRef(false)
  const csStyle: CSSProperties = style || {}

  const inputFocus = React.useRef<HTMLInputElement>(null)
  const refTimer = React.useRef<number | null>(null)

  const [width, height] = useWindowSize()
  const [initOptions, setInitOptions] = React.useState<ItemProps[]>([])
  const [renderOptions, setRenderOptions] = React.useState<ItemProps[]>([])
  const [isFocus, setIsFocus] = React.useState<boolean>(false)
  const [isOpenBody, setIsOpenBody] = React.useState<boolean>(false)
  const [searchText, setSearchText] = React.useState<string | undefined>("")
  const [selectedItems, setSelectedItems] = React.useState<ItemProps[] | null>(
    null
  )
  // serverSide
  const [serverSideSearchText, setServerSideSearchText] = React.useState<
    string | undefined
  >("")

  const toggleDropbox = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.MouseEvent<HTMLDivElement>
      | React.TouchEvent<HTMLDivElement>
  ) => {
    e.preventDefault()
    setIsFocus(!isOpenBody)
    setIsOpenBody(!isOpenBody)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 공백제거
    const _value = e.target.value.replace(/(\s*)/g, "")
    // , 기준 배열로 변환
    const convertValues = isMulti ? split(_value, ",") : e.target.value

    // 기존값 보다 길이가 길면 작성중, 작으면 backspace
    let isRmoving: boolean = !!(
      searchText && searchText?.length > e.target.value.length
    )
    if (isMulti && isRmoving) {
      // 한 글자라도 지울시 매치되지 않는 값들은 unchecked 된다
      const updateSelectedItem = filter(selectedItems, (item) => {
        const findMyItem = find(convertValues, (value) => value === item.name)
        return findMyItem ? true : false
      })
      onChange(updateSelectedItem)
    } else {
      setSearchText(e.target.value)
    }

    // debounce 처리
    // onchange 할때마다 데이터를 바꾸게 되는경우 액션이 너무 많아짐으로 setTime을 걸고 입력이 끝나고 0.5초 뒤에 액션
    if (refTimer.current !== null) {
      // 계속 입력중임으로 타이머리셋하고 새로 등록
      window.clearTimeout(refTimer.current)
      refTimer.current = null
    }
    refTimer.current = window.setTimeout(() => {
      if (!e.target.value || e.target.value === "") {
        setSelectedItems(null)
        onChange && onChange(null)
      }

      if (isMulti) {
        if (isRmoving) {
          setRenderOptions(initOptions)
        } else {
          // 작성된 값들이 option 과 매치되는게 있다면 매치되는 옵션으로 표시
          setRenderOptions(
            filter(initOptions || [], (item) => {
              const hasValue = filter(
                convertValues,
                (value) => !!(item?.name.indexOf(value || "") > -1)
              )
              return hasValue ? (hasValue.length > 0 ? true : false) : false
            })
          )
        }
      } else {
        setRenderOptions(
          filter(initOptions || [], (item, index) => {
            if (item?.name.indexOf(e.target.value || "") > -1) {
              return true
            } else {
              return false
            }
          })
        )
      }

      setServerSideSearchText(e.target.value)
    }, 500)
  }

  const addItem = (list: ItemProps[] | null, item: ItemProps | null) => {
    const initState = list || []
    const findMyItem = item ? find(initState, { value: item.value }) : null

    if (findMyItem) {
      return filter(initState, (i) => i.value !== findMyItem.value)
    } else {
      return item ? initState.concat(item) : list
    }
  }

  const handleOnClick = (item: ItemProps | null) => {
    if (isMulti) {
      onChange && onChange(addItem(selectedItems, item))
    } else {
      onChange && onChange(item || null)
    }
    if (!isServerSide) {
      setRenderOptions(initOptions)
    }
  }

  React.useEffect(() => {
    dataFetchedRef.current = false
    // cleanup
    return () => {
      if (refTimer.current !== null) {
        window.clearTimeout(refTimer.current)
      }
    }
  }, [])

  React.useEffect(() => {
    if (options) {
      // && !isEmpty(options)
      setInitOptions(options)
    }
  }, [options])

  React.useEffect(() => {
    if (initOptions) {
      setRenderOptions(initOptions)

      if (selectedItems && !isMulti) {
        const selectedItem: ItemProps = selectedItems[0]
        const convertItem = find(initOptions, {
          value: selectedItem.value,
        })
        convertItem && setSelectedItems([convertItem])
      }
    }
  }, [initOptions])

  React.useEffect(() => {
    if (isMulti) {
      setSelectedItems(value)
    } else {
      setSelectedItems(value ? [value] : null)
    }
    dataFetchedRef.current = true
  }, [value])

  React.useEffect(() => {
    if (!dataFetchedRef.current) return
    if (isMulti) {
      setSearchText(
        join(
          map(selectedItems, (item) => item.name),
          ", "
        ) || ""
      )
    } else {
      setSearchText(selectedItems?.[0]?.name || "")
    }
  }, [selectedItems])

  React.useEffect(() => {
    if (isFocus) {
      inputFocus.current?.focus()
    } else {
      inputFocus.current?.blur()
    }
  }, [isFocus])

  React.useEffect(() => {
    if (!isOpenBody) {
      setSearchText(
        join(
          map(selectedItems, (item) => item.name),
          ", "
        ) || ""
      )
    } else {
      if (!isServerSide) {
        setRenderOptions(initOptions)
      }
    }
  }, [isOpenBody])

  const renderItem = (item: ItemProps, key: string | number) => {
    if (isMulti) {
      const findMyItem = find(selectedItems, { value: item.value })
      return (
        <div
          key={key}
          className="select_item multi"
          onMouseDown={(e) => {
            e.preventDefault()
            handleOnClick(item)
          }}
        >
          <Checkbox
            id={item.value}
            checked={!!findMyItem}
            theme={theme}
            viewType={viewType}
          >
            {item.name}
          </Checkbox>
        </div>
      )
    } else {
      const findMyItem = find(selectedItems, { value: item.value })
      return (
        <div
          key={key}
          onMouseDown={(e) => {
            if (!item.disabled) {
              handleOnClick(item)
            } else {
              e.preventDefault()
              e.stopPropagation()
            }
          }}
          className={classname(
            "select_item",
            findMyItem ? "selected" : "",
            item.disabled && "disabled"
          )}
          id={item.id ? item.id : item.value}
        >
          {item.render ? item.render(item) : item.name}
        </div>
      )
    }
  }
  const renderBody = React.useMemo(() => {
    if (renderOptions && !isEmpty(renderOptions)) {
      return map(renderOptions, (item, index) => {
        return renderItem(item, index)
      })
    }
  }, [renderOptions, selectedItems])

  const getBodyHeight = () => {
    let itemHeight = 40

    if (size === "lg" && !isMulti) {
      itemHeight = 52
    } else if (size === "sm") {
      itemHeight = 30
    }

    const maxHeight =
      (maxRow ? itemHeight * maxRow : itemHeight * 5) +
      (hasAll ? itemHeight : 0)
    return `${maxHeight}px`
  }

  const renderSelectedItem = () => {
    if (selectedItems) {
      if (isMulti) {
        return (
          <span className="select_toggle_button_value">
            {join(
              map(selectedItems, (item) => item.name),
              ", "
            ) || ""}
          </span>
        )
      } else {
        const item: ItemProps = selectedItems[0]
        return item.render ? (
          <div className="select_toggle_button_value">{item.render(item)}</div>
        ) : (
          <span className="select_toggle_button_value">{item.name}</span>
        )
      }
    } else {
      return (
        <span className="select_toggle_button_value placeholder">
          {placeholder}
        </span>
      )
    }
  }

  const renderSelectBody = () => {
    return (
      <div
        className={classname(
          "select_body_container",
          viewType,
          isOpenBody && "open",
          isMulti && "is_multi",
          isServerSide && serverSideFn && "is_overflow_hidden"
        )}
        style={{
          maxHeight: getBodyHeight(),
          ...(!isServerSide && { overflow: "overlay" }),
          ...(viewType === "web" && {
            left: left ? left : left === 0 ? 0 : "auto",
            right: right ? right : right === 0 ? 0 : "auto",
            top: top
              ? top
              : top === 0
              ? 0
              : `calc(var(--toggle-btn-height) + 8px)`,
            bottom: bottom ? bottom : bottom === 0 ? 0 : "auto",
          }),
        }}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {!isMulti && hasAll && (
          <div className="all_item">
            {renderItem(
              { value: "all", name: common["all"][locale || "ko"] },
              "all"
            )}
          </div>
        )}
        {isServerSide && serverSideFn && (
          <List
            isInit={dataFetchedRef.current}
            primaryKey="value"
            totalKey={totalKey || "total"}
            dataKey={dataKey || "data"}
            searchDataObjectName={searchDataObjectName || "searchTextData"}
            serverSideFn={serverSideFn}
            itemHeight={size === "lg" ? 52 : size === "sm" ? 30 : 40}
            hasSearchData={type === "search"}
            searchData={{ [searchTextKey || "name"]: serverSideSearchText }}
            renderItem={(item) => {
              return renderItem(item, item.value)
            }}
            maxRow={maxRow || 5}
            noDataView={
              <span className="no_match">
                {common["no_search_results_found"][locale || "ko"]}
              </span>
            }
          />
        )}

        {!isServerSide &&
          (!isEmpty(renderOptions) ? (
            renderBody
          ) : (
            <span className="no_match">
              {common["no_search_results_found"][locale || "ko"]}
            </span>
          ))}
      </div>
    )
  }

  return (
    <div
      id={id}
      className={classname(
        "select_container",
        viewType,
        theme,
        type,
        size,
        className
      )}
      style={csStyle}
    >
      <div
        className={classname(
          "select_toggle_button",
          type !== "search" && "default",
          isFocus && "focus",
          isState === "error" && "error"
        )}
        onClick={(e) => toggleDropbox(e)}
      >
        <input
          inputMode={type === "search" ? "text" : "none"}
          ref={inputFocus}
          value={searchText || ""}
          placeholder={placeholder || ""}
          onBlur={(e) => toggleDropbox(e)}
          onChange={(e) => handleChange(e)}
        />
        {type !== "search" && renderSelectedItem()}
        <Icon
          id="caretDown24"
          width={24}
          height={24}
          viewBox={"0 0 24 24"}
          fill={
            searchText || searchText !== "" || isFocus
              ? "var(--grey-80)"
              : "var(--grey-50)"
          }
          viewType={viewType}
        />
      </div>

      {viewType === "web" ? (
        renderSelectBody()
      ) : (
        <div
          className={classname(
            "mobile_select_body_container",
            isOpenBody && "open"
          )}
        >
          {renderSelectBody()}
        </div>
      )}

      {isState === "error" && errorMessage && (
        <span className="select_error">{errorMessage}</span>
      )}
    </div>
  )
}
