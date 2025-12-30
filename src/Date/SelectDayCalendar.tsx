import React, { CSSProperties, ReactElement } from "react"
import classname from "classnames"
import { map, slice } from "lodash-es"
import {
  getMonthDays,
  MONTH_NAMES,
  WEEK_NAMES,
  DAY_TIME,
  CALENDAR_FULL_NAMES,
} from "./const"
import { Button } from "../Button"
import { Icon } from "../Icon"
import { common } from "../locale/resouces"

import "./Calendar.scss"

type CalendarProps = {
  date: Date | undefined
  onChange: (date: Date) => void
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  style?: CSSProperties
  className?: string
  monthNames?: string[]
  weekNames?: string[]
  height?: number
  isReset?: boolean
  locale?: "ko" | "en"
}

export default function SelectDayCalendar({
  viewType = "web",
  theme = "xg",
  date,
  onChange = () => {},
  style,
  className,
  monthNames = MONTH_NAMES,
  weekNames,
  height = 500,
  isReset,
  locale = "ko",
}: CalendarProps) {
  const csStyle: CSSProperties = style || {}
  const isSetDate = React.useRef(false)

  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    undefined
  )
  const [currentIndicator, setCurrentIndicator] = React.useState<
    "month" | "week"
  >("month")

  const [currentYear, setCurrentYear] = React.useState<number>(
    new Date().getFullYear()
  )
  const [currentMonth, setCurrentMonth] = React.useState<number>(
    new Date().getMonth()
  )

  const changeIndicator = (indicator: "year" | "month", num: number) => {
    switch (indicator) {
      case "year":
        setCurrentYear(currentYear + num)
        break
      case "month":
        setCurrentMonth(currentMonth + num)
        break
    }
  }

  const fillMonth = (date: Date = new Date(currentYear, currentMonth)) => {
    // currentMonth > 11 이 되면 다음 년 1월로 재 랜더
    // currentMonth < 0 이 되면 이전 년 12월로 재 랜더
    setCurrentYear(date.getFullYear())
    setCurrentMonth(date.getMonth())

    const monthDays = getMonthDays(date)

    return map(monthDays, (week, weekIndex) => {
      return (
        <div className="datepicker_week_container" key={weekIndex}>
          {map(week, (day, dayKey) => {
            return renderDay(day, dayKey)
          })}
        </div>
      )
    })
  }

  const renderDay = (day: Date, dayKey: number) => {
    const classList = ["calendar_day_container", "select_day"]
    const initSelectedDate = selectedDate ? new Date(selectedDate) : null

    let dataDay: string = `${day.getDate()}`
    let isDisabled = false

    // 오늘
    if (Date.now() - +day >= 0 && Date.now() - +day <= DAY_TIME) {
      classList.push("calendar_day_today")
    }

    // 현재 달 지난 인접한 날짜
    if (day.getMonth() !== currentMonth) {
      classList.push("calendar_day_outday")
      dataDay = "outday_" + dataDay
    }

    // 선택된 날짜
    if (
      initSelectedDate &&
      day.getTime() ===
        new Date(initSelectedDate.setHours(0, 0, 0, 0)).getTime()
    ) {
      classList.push("calendar_day_selected")
    }

    return (
      <div
        data-day={dataDay}
        className={classList.join(" ")}
        key={dayKey}
        onClick={() => {
          if (!isDisabled) {
            onChange(day)
          }
        }}
      >
        <div className="calendar_day_wrap">
          <span className="calendar_day_num">{day.getDate()}</span>
        </div>
      </div>
    )
  }

  React.useEffect(() => {
    // 시간이 변경되어 date가 바뀐경우 (isSetDate === true)는 이미 세팅 되어있음으로 새로 하지 않아도 된다
    // -> 다시 false 처리 해주어 리셋 해준다
    if (!isSetDate.current) {
      setSelectedDate(date)
    } else {
      isSetDate.current = false
    }
  }, [date])

  const renderIndicator = React.useMemo(() => {
    switch (currentIndicator) {
      case "month":
        return `${currentYear}.${
          monthNames ? monthNames[currentMonth] : MONTH_NAMES[currentMonth]
        }`
      default:
        return `${currentYear}.${
          monthNames ? monthNames[currentMonth] : MONTH_NAMES[currentMonth]
        }`
    }
  }, [currentIndicator, currentYear, currentMonth])

  const renderBody = React.useMemo(() => {
    switch (currentIndicator) {
      case "month":
        return fillMonth()
      default:
        return fillMonth(new Date())
    }
  }, [currentIndicator, currentMonth, currentYear, selectedDate])

  return (
    <div
      className={classname("datepicker_container", theme, className, viewType)}
      style={{ ...csStyle, height: `${height}px` }}
    >
      <div
        className={classname("calendar_container", "calendar_view", viewType)}
      >
        <div className="calendar_header_wrap">
          <div className="calendar_header">
            <Button
              viewType={viewType}
              theme={theme}
              type="icon"
              style={{ width: "28px", height: "28px", border: "none" }}
              onClick={() => changeIndicator("month", -1)}
            >
              <Icon id="arrowLeft" width={24} height={24} viewType={viewType} />
            </Button>
            <div className="calendar_indicator">{renderIndicator}</div>
            <Button
              viewType={viewType}
              theme={theme}
              type="icon"
              style={{ width: "28px", height: "28px", border: "none" }}
              onClick={() => changeIndicator("month", +1)}
            >
              <Icon
                id="arrowRight"
                width={24}
                height={24}
                viewType={viewType}
              />
            </Button>

            {/* {viewType === "web" && (
            <div className="today_button_wrap">
              <Button
                className="today_button"
                viewType={viewType}
                theme={theme}
                type="line"
                size="md"
                onClick={() => {
                  setCurrentYear(new Date().getFullYear())
                  setCurrentMonth(new Date().getMonth())
                }}
              >
                {common["today"][locale || "ko"] || "오늘"}
              </Button>
            </div>
          )} */}
          </div>
          <div className="today_button_wrap">
            <Button
              className="today_button"
              viewType={viewType}
              theme={theme}
              type="line"
              size="md"
              onClick={() => {
                setCurrentYear(new Date().getFullYear())
                setCurrentMonth(new Date().getMonth())
              }}
            >
              {common["today"][locale || "ko"] || "오늘"}
            </Button>
          </div>
        </div>
        <ul className={classname("calendar_week_title", "isShow")}>
          {weekNames
            ? map(weekNames, (week, index) => <li key={index}>{week}</li>)
            : map(WEEK_NAMES, (week, index) => (
                <li key={index}>{common[week][locale || "ko"]}</li>
              ))}
        </ul>
        <div className="calendar_body">{renderBody}</div>
      </div>
    </div>
  )
}
