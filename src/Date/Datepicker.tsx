import React, { CSSProperties, ReactElement } from "react"
import classname from "classnames"
import { map, filter, find, isArray, isNull } from "lodash-es"
import { Button } from "../Button"
import { Icon } from "../Icon"
import { Select } from "../Select"
import {
  formatDate,
  getMonthDays,
  getYearFormat,
  getMonthFormat,
  MONTH_NAMES,
  WEEK_NAMES,
  DAY_TIME,
  HOUR_OPTIONS,
  MINUTE_OPTIONS,
} from "./const"
import { common } from "../locale/resouces"

import "./Calendar.scss"

type timeItemProp = { name: string; value: any; [key: string]: any }
type DatepickerProps = {
  date: Date | undefined
  onChange: (date: Date) => void
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  type?: "day" | "month" | "year" | "time"
  style?: CSSProperties
  className?: string
  isShowIcon?: boolean
  monthNames?: string[]
  weekNames?: string[]
  isDuration?: "start" | "end"
  disabledDate?: Date | undefined
  left?: number | string
  right?: number | string
  bottom?: number | string
  top?: number | string
  format?: string
  locale?: "ko" | "en"
  timeLayoutDirection?: "column" | "row"
  isState?: "default" | "error"
  errorMessage?: string | undefined
}

/**
 * type 별 format
 * - 년, 월, 일 포맷의 조합으로 특수문자로 구분한다
 * - 년 `yyyy` `yy` `YYYY` `YY`
 * - 월 `mm` `m` `MM` `M`
 * - 일 `dd` `d` `DD` `D`
 *
 * type `day`
 * - ex: `yyyy.mm.dd` `dd.mm.yyyy` `yy-mm-dd` `YY.M.D`
 *
 * type `month`
 * - ex: `yyyy.mm` `mm.yyyy` `yy-mm` `YY.M`
 *
 * type `year`
 * - ex: `yyyy` `yy` `YYYY` `YY`
 */
export default function Datepicker({
  theme = "xg",
  size = "md",
  type = "day",
  style,
  viewType = "web",
  className,
  date,
  isShowIcon = true,
  onChange,
  monthNames = MONTH_NAMES,
  weekNames,
  isDuration,
  disabledDate,
  left,
  right,
  bottom,
  top,
  format,
  locale = "ko",
  timeLayoutDirection = "row",
  isState,
  errorMessage,
}: DatepickerProps) {
  const csStyle: CSSProperties = style || {}

  const isSetDate = React.useRef(false)
  const inputFocus = React.useRef<HTMLInputElement>(null)

  const [isFocus, setIsFocus] = React.useState<boolean>(false)
  const [isOpenBody, setIsOpenBody] = React.useState<boolean>(false)
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    undefined
  )
  const [currentIndicator, setCurrentIndicator] = React.useState<
    "month" | "year" | "decade"
  >("month")
  const [currentYear, setCurrentYear] = React.useState<number>(
    new Date().getFullYear()
  )
  const [currentMonth, setCurrentMonth] = React.useState<number>(
    new Date().getMonth()
  )

  // 시간
  const [selectedHour, setSelectedHour] = React.useState<timeItemProp | null>(
    null
  )
  const [selectedMinute, setSelectedMinute] =
    React.useState<timeItemProp | null>(null)
  const [hourOptions, setHourOptions] =
    React.useState<timeItemProp[]>(HOUR_OPTIONS)
  const [minuteOptions, setMinuteOptions] =
    React.useState<timeItemProp[]>(MINUTE_OPTIONS)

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

  const handleOnChangeTime = (value: any, type: "h" | "m") => {
    if (!isArray(value)) {
      switch (type) {
        case "h":
          setSelectedHour(value)
          break
        case "m":
          setSelectedMinute(value)
          break
      }
    }
  }

  const changeIndicator = (
    indicator: "year" | "month" | "decade",
    num: number
  ) => {
    switch (indicator) {
      case "decade":
        setCurrentYear(currentYear + 10 * num)
        break
      case "year":
        setCurrentYear(currentYear + num)
        break
      case "month":
        setCurrentMonth(currentMonth + num)
        break
    }
  }

  const fillDecade = () => {
    const from = Math.floor(currentYear / 10) * 10
    // 달 표시 ( 5행 2열 )
    return map([0, 1, 2, 3, 4], (i) => (
      <ul className="datepicker_week_container" key={i}>
        {map([0, 1], (j) => renderYear(from + i * 2 + j))}
      </ul>
    ))
  }

  const renderYear = (fullYear: number) => {
    let isDisabled = false
    const classList = ["calendar_day_container"]

    if (new Date().getFullYear() === fullYear) {
      classList.push("calendar_day_today month")
    }

    if (selectedDate && fullYear === selectedDate.getFullYear()) {
      classList.push("calendar_day_selected")
    }

    if (
      isDuration === "start" &&
      disabledDate &&
      fullYear > disabledDate.getFullYear()
    ) {
      classList.push("disabled")
      isDisabled = true
    }

    if (
      isDuration === "end" &&
      disabledDate &&
      fullYear < disabledDate.getFullYear()
    ) {
      classList.push("disabled")
      isDisabled = true
    }

    return (
      <li
        key={fullYear}
        className={classList.join(" ")}
        onClick={() => {
          if (!isDisabled) {
            setIsFocus(false)
            onChange(new Date(new Date().setFullYear(fullYear)))
          }
        }}
      >
        {fullYear}
      </li>
    )
  }

  const fillYear = () => {
    const fullYear = currentYear

    // 달 표시 ( 4행 3열 )
    return map([0, 1, 2, 3], (i) => (
      <ul className="datepicker_week_container" key={i}>
        {map([0, 1, 2], (j) => renderMonth(new Date(fullYear, i * 3 + j)))}
      </ul>
    ))
  }

  const renderMonth = (day: Date = new Date(currentYear)) => {
    let isDisabled = false
    const classList = ["calendar_day_container"]
    if (
      new Date().getMonth() === day.getMonth() &&
      new Date().getFullYear() === day.getFullYear()
    ) {
      classList.push("calendar_day_today month")
    }

    const convertSelectedDate = selectedDate ? new Date(selectedDate) : null
    const convertDisabledDate = disabledDate ? new Date(disabledDate) : null

    if (
      convertSelectedDate &&
      day.getFullYear() === convertSelectedDate.getFullYear() &&
      day.getMonth() === convertSelectedDate.getMonth()
    ) {
      classList.push("calendar_day_selected")
    }

    // 년도가 같으면 월로 비교
    if (
      convertDisabledDate &&
      day.getFullYear() === convertDisabledDate.getFullYear()
    ) {
      // isDuration === 'start' 는 시작 날짜로 disabledDate 가 endDate가 되며 그 이후 값은 선택 할 수 없다
      if (
        isDuration === "start" &&
        day.getMonth() > convertDisabledDate.getMonth()
      ) {
        classList.push("disabled")
        isDisabled = true
      }

      // isDuration === 'end' 는 끝 날짜로 disabledDate 가 startDate 되며 그 이전 값은 선택 할 수 없다
      if (
        isDuration === "end" &&
        day.getMonth() < convertDisabledDate.getMonth()
      ) {
        classList.push("disabled")
        isDisabled = true
      }
    }

    // 년도로만 비교
    if (
      isDuration === "start" &&
      convertDisabledDate &&
      day.getFullYear() > convertDisabledDate.getFullYear()
    ) {
      classList.push("disabled")
      isDisabled = true
    }

    if (
      isDuration === "end" &&
      convertDisabledDate &&
      day.getFullYear() < convertDisabledDate.getFullYear()
    ) {
      classList.push("disabled")
      isDisabled = true
    }

    const monthText = MONTH_NAMES[day.getMonth()]
    return (
      <li
        key={monthText}
        className={classList.join(" ")}
        onClick={() => {
          if (!isDisabled) {
            setIsFocus(false)
            onChange(day)
          }
        }}
      >
        {monthText}
      </li>
    )
  }

  const fillMonth = (date: Date = new Date(currentYear, currentMonth)) => {
    // currentMonth > 11 이 되면 다음 년 1월로 재 랜더
    // currentMonth < 0 이 되면 이전 년 12월로 재 랜더
    setCurrentYear(date.getFullYear())
    setCurrentMonth(date.getMonth())

    const monthDays = getMonthDays(date)

    return map(monthDays, (week, weekIndex) => {
      let checkWeekRenderEnable = false
      !checkWeekRenderEnable &&
        map(week, (day) => {
          if (day.getMonth() === currentMonth) {
            checkWeekRenderEnable = true
          }
        })

      if (checkWeekRenderEnable) {
        return (
          <ul className="datepicker_week_container" key={weekIndex}>
            {map(week, (day, dayKey) => {
              return renderDay(day, dayKey)
            })}
          </ul>
        )
      }
    })
  }

  const renderDay = (day: Date, dayKey: number) => {
    const classList = ["calendar_day_container"]
    const convertDisabledDate = disabledDate
      ? new Date(
          type === "time"
            ? disabledDate.setSeconds(0, 0)
            : disabledDate.setHours(0, 0, 0, 0)
        )
      : null
    const selectedDateHour =
      type === "time" &&
      (selectedDate?.getHours() || selectedDate?.getHours() === 0)
        ? selectedDate?.getHours()
        : null
    const selectedDateMinute =
      type === "time" &&
      (selectedDate?.getMinutes() || selectedDate?.getMinutes() === 0)
        ? selectedDate?.getMinutes()
        : null

    // 조건 비교를 위해 값을 바꿔야 해서 새로운 변수에 새로 할당 ( new Date 로 한번더 선언하지 않으면 모든 값이 변경됨)
    const initSelectedDate = selectedDate ? new Date(selectedDate) : null
    const initDay = new Date(day)
    let isDisabled = false

    // 오늘
    if (Date.now() - +day >= 0 && Date.now() - +day <= DAY_TIME) {
      classList.push("calendar_day_today")
    }

    // 현재 달 지난 인접한 날짜
    if (day.getMonth() !== currentMonth) {
      classList.push("calendar_day_outday")
    }

    // 선택된 날짜
    if (
      initSelectedDate &&
      day.getTime() ===
        new Date(initSelectedDate.setHours(0, 0, 0, 0)).getTime()
    ) {
      classList.push("calendar_day_selected")
    }

    // isDuration === 'start' 는 시작 날짜로 disabledDate 가 endDate가 되며 그 이후 값은 선택 할 수 없다
    const dayStartTime = new Date(
      initDay.setHours(
        isNull(selectedDateHour) ? 0 : selectedDateHour,
        isNull(selectedDateMinute) ? 0 : selectedDateMinute,
        0,
        0
      )
    )
    if (
      isDuration === "start" &&
      convertDisabledDate &&
      dayStartTime.getTime() > convertDisabledDate.getTime()
    ) {
      classList.push("disabled")
      isDisabled = true
    }

    // isDuration === 'end' 는 끝 날짜로 disabledDate 가 startDate 되며 그 이전 값은 선택 할 수 없다
    const dayEndTime = new Date(
      initDay.setHours(
        isNull(selectedDateHour) ? 23 : selectedDateHour,
        isNull(selectedDateMinute) ? 59 : selectedDateMinute,
        0,
        0
      )
    )
    if (
      isDuration === "end" &&
      convertDisabledDate &&
      dayEndTime.getTime() < convertDisabledDate.getTime()
    ) {
      classList.push("disabled")
      isDisabled = true
    }

    return (
      <li
        className={classList.join(" ")}
        key={dayKey}
        onClick={() => {
          if (!isDisabled) {
            setIsFocus(false)
            onChange(
              new Date(
                day.setHours(
                  selectedHour?.value || 0,
                  selectedMinute?.value || 0
                )
              )
            )
            // setSelectedDate(day)
          }
        }}
      >
        {day.getDate()}
      </li>
    )
  }

  React.useEffect(() => {
    switch (type) {
      case "year":
        setCurrentIndicator("decade")
        break
      case "month":
        setCurrentIndicator("year")
        break
      case "day":
        setCurrentIndicator("month")
        break
      default:
        setCurrentIndicator("month")
        break
    }
  }, [type])

  React.useEffect(() => {
    if (isFocus) {
      inputFocus.current?.focus()
    } else {
      inputFocus.current?.blur()
    }
  }, [isFocus])

  React.useEffect(() => {
    if (viewType === "mobile") {
      const dimmElement = document.getElementById("modalDimm")
      const layer = dimmElement?.dataset.layer || -1
      if (isOpenBody) {
        if (!dimmElement) {
          const dimm = document.createElement("div")
          dimm.id = "modalDimm"
          dimm.classList.add("dimm")
          dimm.classList.add(theme || "")
          dimm.classList.add(viewType || "")
          dimm.style.backgroundColor = "var(--dimm-layer)"
          dimm.dataset.layer = "0"

          document.body.append(dimm)
          document.body.style.overflow = "hidden"
        } else {
          dimmElement.dataset.layer = String(+layer + 1)
          dimmElement.style.display = "block"
          document.body.style.overflow = "hidden"
        }
      } else {
        if (dimmElement) {
          if (+layer < 1) {
            dimmElement.style.display = "none"
            document.body.style.overflow = "auto"
            dimmElement.dataset.layer = "-1"
          } else {
            dimmElement.dataset.layer = String(+layer - 1)
          }
        }
      }
    }
  }, [isOpenBody, viewType])

  React.useEffect(() => {
    // 시간이 변경되어 date가 바뀐경우 (isSetDate === true)는 이미 세팅 되어있음으로 새로 하지 않아도 된다
    // -> 다시 false 처리 해주어 리셋 해준다
    if (!isSetDate.current) {
      setSelectedDate(date)
      // console.log("3. change Date ::", date)
      if (date) {
        if (selectedHour?.value !== date?.getHours()) {
          setSelectedHour(
            find(HOUR_OPTIONS, { value: date.getHours() }) || null
          )
        }

        if (selectedMinute?.value !== date?.getMinutes()) {
          setSelectedMinute(
            find(MINUTE_OPTIONS, { value: date.getMinutes() }) || null
          )
        }
      } else {
        setSelectedHour(null)
        setSelectedMinute(null)
      }
    } else {
      isSetDate.current = false
    }
  }, [date])

  React.useEffect(() => {
    // console.log("1. change Time")
    if (selectedDate) {
      isSetDate.current = true
      onChange(
        new Date(
          selectedDate?.setHours(
            selectedHour?.value || 0,
            selectedMinute?.value || 0
          )
        )
      )
    }
  }, [selectedHour, selectedMinute])

  React.useEffect(() => {
    // 1. type === time
    if (type === "time" && disabledDate && selectedDate) {
      const _disabledDate = formatDate(disabledDate, "day", "yyyy_mm_dd")
      const _selectedDate = formatDate(selectedDate, "day", "yyyy_mm_dd")
      // 2. disabledDate와, selectedDate 가 같을때 시간 옵션 확인
      if (_disabledDate === _selectedDate) {
        if (isDuration === "start") {
          // 시 옵션 재세팅
          setHourOptions(
            map(HOUR_OPTIONS, (hour, index) => {
              if (+hour.value > +disabledDate.getHours()) {
                return { ...hour, disabled: true }
              } else {
                return hour
              }
            })
          )
          // 3.disabledDate와 선택된 시간(selectedHour)이 같을때 분 옵션 확인
          if (selectedHour?.value === disabledDate.getHours()) {
            // 분 옵션 재세팅
            setMinuteOptions(
              map(MINUTE_OPTIONS, (minute) => {
                if (+minute.value > +disabledDate.getMinutes()) {
                  return { ...minute, disabled: true }
                } else {
                  return minute
                }
              })
            )
          } else {
            setMinuteOptions(MINUTE_OPTIONS)
          }
        }

        // start 로직과 동일
        if (isDuration === "end") {
          setHourOptions(
            map(HOUR_OPTIONS, (hour) => {
              if (+hour.value < +disabledDate.getHours()) {
                return { ...hour, disabled: true }
              } else {
                return hour
              }
            })
          )

          if (selectedHour?.value === disabledDate.getHours()) {
            setMinuteOptions(
              map(MINUTE_OPTIONS, (minute) => {
                if (+minute.value < +disabledDate.getMinutes()) {
                  return { ...minute, disabled: true }
                } else {
                  return minute
                }
              })
            )
          } else {
            setMinuteOptions(MINUTE_OPTIONS)
          }
        }
      } else {
        // 시, 분 옵션 리셋
        setHourOptions(HOUR_OPTIONS)
        setMinuteOptions(MINUTE_OPTIONS)
      }
    }
  }, [disabledDate, selectedDate])

  const renderIndicator = React.useMemo(() => {
    const orderFormat = (earchFormat: string) => {
      const firstChar = earchFormat.toLowerCase()[0]
      switch (firstChar) {
        case "y":
          return getYearFormat(currentYear, earchFormat)
        case "m":
          return getMonthFormat(
            monthNames ? monthNames[currentMonth] : MONTH_NAMES[currentMonth],
            earchFormat
          )
        default:
          return null
      }
    }

    const reg = /[\{\}\[\]\/?.,;:|\)*~`!^\-_+<>@\#$%&\\\=\(\'\"]/gi
    const point: string = format?.match(reg)?.[0] || "."

    switch (currentIndicator) {
      case "decade":
        const from = Math.floor(currentYear / 10) * 10
        return `${from} - ${from + 9}`
      case "year":
        return currentYear
      case "month":
        if (format && currentMonth > -1 && currentMonth < 12) {
          const eachFormats = format?.split(point) || ["yyyy", "mm"]
          const removeNull = filter(
            [
              orderFormat(eachFormats[0]),
              orderFormat(eachFormats[1]),
              eachFormats[2] ? orderFormat(eachFormats[2]) : null,
            ],
            (item) => !!item
          )
          return removeNull.join(point)
        } else {
          return `${currentYear}.${
            monthNames ? monthNames[currentMonth] : MONTH_NAMES[currentMonth]
          }`
        }
      default:
        return `${currentYear}.${
          monthNames ? monthNames[currentMonth] : MONTH_NAMES[currentMonth]
        }`
    }
  }, [currentIndicator, currentYear, currentMonth])

  const renderBody = React.useMemo(() => {
    switch (currentIndicator) {
      case "decade":
        return fillDecade()
      case "year":
        return fillYear()
      case "month":
        return fillMonth()
      default:
        return fillMonth(new Date())
    }
  }, [
    currentIndicator,
    currentMonth,
    currentYear,
    selectedDate,
    disabledDate,
    isDuration,
  ])

  const renderSelectedDate = React.useMemo(() => {
    switch (currentIndicator) {
      case "decade":
        return selectedDate
          ? formatDate(selectedDate, "year", format)
          : format || "yyyy"
      case "year":
        return selectedDate
          ? formatDate(selectedDate, "month", format)
          : format || "yyyy.mm"
      case "month":
        return selectedDate
          ? formatDate(selectedDate, "day", format)
          : format || "yyyy.mm.dd"
      default:
        return selectedDate
          ? formatDate(selectedDate, "day", format)
          : format || "yyyy.mm.dd"
    }
  }, [selectedDate, currentIndicator])

  return (
    <div
      className={classname(
        "datepicker_box",
        type === "time" && timeLayoutDirection,
        viewType,
        size
      )}
    >
      <div
        className={classname(
          "datepicker_container",
          "datepicker",
          viewType,
          theme,
          size,
          className
        )}
        style={csStyle}
      >
        <div
          className={classname(
            "datepicker_toggle_button",
            isFocus && "focus",
            isShowIcon && "has_icon",
            isState
          )}
          onClick={(e) => toggleDropbox(e)}
        >
          <input
            ref={inputFocus}
            onBlur={(e) => toggleDropbox(e)}
            inputMode="none"
          />
          <span className={classname(!selectedDate && "placeholder")}>
            {renderSelectedDate}
          </span>
          {isShowIcon && (
            <Icon
              id="calendar24"
              width={24}
              height={24}
              viewBox={"0 0 24 24"}
              fill={isFocus ? "var(--grey-80)" : "var(--grey-50)"}
              viewType={viewType}
            />
          )}
        </div>
        <div
          className={classname(
            "datepicker_body",
            "calendar_container",
            "datepicker_view",
            viewType,
            isOpenBody && "open"
          )}
          onMouseDown={(e) => {
            e.preventDefault()
          }}
          style={
            viewType === "web"
              ? {
                  left: left ? left : left === 0 ? 0 : "auto",
                  right: right ? right : right === 0 ? 0 : "auto",
                  top: top ? top : top === 0 ? 0 : "calc(100% + 8px)",
                  bottom: bottom ? bottom : bottom === 0 ? 0 : "auto",
                }
              : {}
          }
        >
          <div className="calendar_header">
            <Button
              theme={theme}
              type="icon"
              viewType={viewType}
              onClick={() =>
                changeIndicator(
                  currentIndicator === "decade" ? "decade" : "year",
                  -1
                )
              }
            >
              <Icon id="doubleArrowLeft" viewType={viewType} />
            </Button>
            {currentIndicator === "month" && (
              <Button
                theme={theme}
                type="icon"
                viewType={viewType}
                onClick={() => changeIndicator("month", -1)}
              >
                <Icon id="arrowLeft" viewType={viewType} />
              </Button>
            )}

            <div className="calendar_indicator">{renderIndicator}</div>
            {currentIndicator === "month" && (
              <Button
                theme={theme}
                type="icon"
                viewType={viewType}
                onClick={() => changeIndicator("month", +1)}
              >
                <Icon id="arrowRight" viewType={viewType} />
              </Button>
            )}

            <Button
              theme={theme}
              type="icon"
              viewType={viewType}
              onClick={() =>
                changeIndicator(
                  currentIndicator === "decade" ? "decade" : "year",
                  +1
                )
              }
            >
              <Icon id="doubleArrowRight" viewType={viewType} />
            </Button>
          </div>

          <ul
            className={classname(
              "calendar_week_title",
              currentIndicator === "month" && "isShow"
            )}
          >
            {weekNames
              ? map(weekNames, (week, index) => <li key={index}>{week}</li>)
              : map(WEEK_NAMES, (week, index) => (
                  <li key={index}>{common[week][locale || "ko"]}</li>
                ))}
          </ul>
          <div className="calendar_body">{renderBody}</div>
        </div>
      </div>
      {isState === "error" && errorMessage && (
        <span className="datepicker_label_error">{errorMessage}</span>
      )}
      {type === "time" && (
        <div className="time_picker_container">
          <Select
            options={hourOptions || []}
            viewType={viewType}
            theme={theme}
            size={size}
            locale={locale}
            placeholder="hh"
            value={selectedHour}
            onChange={(hour) => handleOnChangeTime(hour, "h")}
            top={top}
            bottom={bottom}
            left={left}
            right={right}
          />
          <span>:</span>
          <Select
            options={minuteOptions || []}
            viewType={viewType}
            theme={theme}
            size={size}
            locale={locale}
            placeholder="mm"
            value={selectedMinute}
            onChange={(minute) => handleOnChangeTime(minute, "m")}
            top={top}
            bottom={bottom}
            left={left}
            right={right}
          />
        </div>
      )}
    </div>
  )
}
