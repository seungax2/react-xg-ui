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

type DragSelectProps = {
  start: Date | undefined
  end: Date | undefined
}
type ResponseProps = {
  data: any
  [key: string]: any
}
type eventProps = {
  id?: string | number
  date: Date
  color?: string
  name: string
}
type CalendarProps = {
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  style?: CSSProperties
  className?: string
  monthNames?: string[]
  weekNames?: string[]
  height?: number
  event?: eventProps[]
  getEventDataFn?: (month: Date) => Promise<ResponseProps>
  onClickEvent?: (id: string | number) => void
  onDoubleClickDate?: (date: Date) => void
  isReset?: boolean
  locale?: "ko" | "en"
  onDragEnd?: (dates: DragSelectProps) => void | undefined
  selectedDateList?: Date[] | undefined
}

export default function Calendar({
  viewType = "web",
  theme = "xg",
  style,
  className,
  monthNames = MONTH_NAMES,
  weekNames,
  height = 900,
  event,
  getEventDataFn,
  onClickEvent,
  onDoubleClickDate,
  isReset,
  locale = "ko",
  onDragEnd = undefined,
  selectedDateList = undefined,
}: CalendarProps) {
  const csStyle: CSSProperties = style || {}

  const inputFocus = React.useRef<HTMLInputElement[]>([])
  const isDragging = React.useRef<boolean>(false)
  const mouseMoveTimer = React.useRef<number | null>(null)
  const mouseDownTimer = React.useRef<number | null>(null)

  const [isFocus, setIsFocus] = React.useState<{
    dayKey: number
    state: boolean
  } | null>(null)
  const [currentIndicator, setCurrentIndicator] = React.useState<
    "month" | "week"
  >("month")

  const [currentYear, setCurrentYear] = React.useState<number>(
    new Date().getFullYear()
  )
  const [currentMonth, setCurrentMonth] = React.useState<number>(
    new Date().getMonth()
  )
  const [renderEvent, setRenderEvent] = React.useState<eventProps[]>([])
  const [dragSelect, setDragSelect] = React.useState<DragSelectProps>({
    start: undefined,
    end: undefined,
  })

  const toggleDropbox = (
    key: number,
    isOpen: boolean,
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.MouseEvent<HTMLSpanElement>
      | React.TouchEvent<HTMLSpanElement>
  ) => {
    e.preventDefault()
    setIsFocus({ dayKey: key, state: isOpen })
  }

  const getEventData = async (month: Date) => {
    if (getEventDataFn) {
      const response = await getEventDataFn(month)
      if (response.data) {
        setRenderEvent(
          map(response.data, (event, index) => ({
            ...event,
            index,
          }))
        )
      }
    }
  }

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

  const mouseMoveTimerReset = () => {
    if (mouseMoveTimer.current !== null) {
      window.clearTimeout(mouseMoveTimer.current)
      mouseMoveTimer.current = null
    }
  }

  const mouseDown = (e: React.MouseEvent<HTMLDivElement>, day: Date) => {
    // 일반 클릭과, 더블클릭과 구분하기 위해
    // 0.3초 되에 드래그 상태로 만들고
    // 그전에 mouseup 될경우 타이머 리셋
    mouseDownTimer.current = window.setTimeout(() => {
      isDragging.current = true
      setDragSelect({ start: day, end: day })
    }, 200)
  }

  const mouseMove = (e: React.MouseEvent, day: Date) => {
    if (isDragging.current) {
      mouseMoveTimerReset()
      mouseMoveTimer.current = window.setTimeout(() => {
        setDragSelect((state) => ({ ...state, end: day }))
      }, 100)
    }
  }

  const mouseUp = (e: React.MouseEvent, day: Date) => {
    if (isDragging.current) {
      isDragging.current = false
      mouseMoveTimerReset()
      setDragSelect((state) => {
        if (onDragEnd && state.start && day) {
          let from = state.start.getTime()
          let to = day.getTime()

          if (from < to) {
            onDragEnd({ start: state.start, end: day })
          } else {
            onDragEnd({ start: day, end: state.start })
          }
        }
        return { ...state, end: day }
      })
    } else {
      // 드래그 상태가 아닌경우 아직 mouseDown 에서 0.3 초 지나지 않은것
      // 타이머 리셋
      if (mouseDownTimer.current !== null) {
        window.clearTimeout(mouseDownTimer.current)
        mouseDownTimer.current = null
      }
    }
  }

  // const dragStart = (e: React.DragEvent<HTMLElement>, day: Date) => {
  //   if (isDraggable) {
  //     console.log("dragStarg :: ", e.target, day, e.dataTransfer)
  //     e.dataTransfer.effectAllowed = "move"
  //   }
  // }

  // const dragOver = (e: React.DragEvent<HTMLElement>, day: Date) => {
  //   // dragOverDay.current = day;
  //   console.log("dragOver :: ", e.target, day)
  // }

  // const dragDrop = (e: React.DragEvent<HTMLElement>, day: Date) => {
  //   // dragOverDay.current = day;
  //   console.log("dragDrop :: ", e.target, day)
  // }

  React.useEffect(() => {
    if (isFocus) {
      if (isFocus.state) {
        inputFocus.current[isFocus.dayKey]?.focus()
      } else {
        inputFocus.current[isFocus.dayKey]?.blur()
      }
    }
  }, [isFocus])

  React.useEffect(() => {
    if (event) {
      setRenderEvent(map(event, (e, index) => ({ ...e, index })))
    } else {
      setRenderEvent([])
    }
  }, [event])

  React.useEffect(() => {
    getEventData(new Date(currentYear, currentMonth))
  }, [currentMonth])

  React.useEffect(() => {
    if (isReset) {
      getEventData(new Date(currentYear, currentMonth))
    }
  }, [isReset])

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
    const classList = ["calendar_day_container"]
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

    const dayEvent: eventProps[] = []
    map(renderEvent || [], (e: eventProps) => {
      // 해당날짜에 해당하는 이벤트 가져오기
      if (
        e.date &&
        day.getTime() === new Date(e.date.setHours(0, 0, 0, 0)).getTime()
      ) {
        dayEvent.push(e)
      }
    })

    map(selectedDateList || [], (date: Date) => {
      // 사용자가 직접 선택된 날짜로 지정한경우 (스타일 적용 이외에 다른 기능 없음)
      if (day.getTime() === new Date(date.setHours(0, 0, 0, 0)).getTime()) {
        classList.push("calendar_day_selected")
      }
    })

    if (isDragging.current && dragSelect.start && dragSelect.end) {
      let from = dragSelect.start.getTime()
      let to = dragSelect.end.getTime()

      if (from > to) {
        if (day.getTime() <= from && day.getTime() >= to) {
          classList.push("drag_selected")
        }
      } else {
        if (day.getTime() <= to && day.getTime() >= from) {
          classList.push("drag_selected")
        }
      }
    }

    const EventItem = (props: { event: eventProps }) => {
      const { event } = props
      return (
        <span
          className="calendar_event_tag"
          style={{
            backgroundColor: event.color || "rgba(255, 239, 239, 1)",
          }}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onClickEvent && onClickEvent(event.id || event.name)
          }}
          onDoubleClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
          onMouseDown={(e) => {
            e.stopPropagation()
          }}
        >
          {event.name}
        </span>
      )
    }

    return (
      <div
        data-day={dataDay}
        className={classList.join(" ")}
        key={dayKey}
        onClick={() => {
          if (!isDisabled) {
            // setSelectedDate(day)
          }
        }}
        onMouseDown={(e) => {
          if (onDragEnd) {
            e.stopPropagation()
            mouseDown(e, day)
          }
        }}
        onMouseMove={(e) => {
          mouseMove(e, day)
        }}
        onMouseUp={(e) => {
          mouseUp(e, day)
        }}
      >
        <div
          className="calendar_day_wrap"
          onDoubleClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onDoubleClickDate && onDoubleClickDate(day)
          }}
        >
          <span className="calendar_day_num">{day.getDate()}</span>
          <div className="calendar_event_wrap">
            {map(
              dayEvent.length > 3 ? slice(dayEvent, 0, 2) : dayEvent,
              (e, index) => {
                return <EventItem event={e} key={index} />
              }
            )}
            {dayEvent.length > 3 && (
              <span
                id={day.toDateString()}
                className="event_more"
                onClick={(e) => toggleDropbox(dayKey, true, e)}
                onMouseDown={(e) => {
                  e.stopPropagation()
                }}
              >
                {locale === "ko"
                  ? `그 외 ${slice(dayEvent, 2, dayEvent.length).length} 개`
                  : `${slice(dayEvent, 2, dayEvent.length).length} more`}

                <input
                  ref={(el) => {
                    if (el) inputFocus.current[dayKey] = el
                  }}
                  onBlur={(e) => toggleDropbox(dayKey, false, e)}
                  inputMode="none"
                />
              </span>
            )}
          </div>

          {dayEvent.length > 3 && (
            <div
              className={classname(
                "event_more_container",
                isFocus?.dayKey === dayKey && isFocus?.state && "open",
                day.getDay() === 6 && "last" // 토요일은 오른쪽에 툴팁이 올 수 없어 왼쪽으로 정렬
              )}
              onMouseDown={(e) => {
                e.preventDefault()
              }}
            >
              <p className="arrow">
                <span></span>
              </p>
              <p className="event_more_date">
                <span>
                  {MONTH_NAMES[day.getMonth()]}
                  {locale === "ko" ? "월" : "."}
                </span>
                <span>
                  {day.getDate()}
                  {locale === "ko" ? "일" : "."}
                </span>
                <span>
                  {common[CALENDAR_FULL_NAMES[day.getDay()]][locale || "ko"]}
                </span>
              </p>
              <div className="event_more_scroll_wrap">
                <div className="calendar_event_wrap">
                  {map(
                    dayEvent.length > 3
                      ? slice(dayEvent, 2, dayEvent.length)
                      : dayEvent,
                    (e, index) => {
                      return <EventItem event={e} key={index} />
                    }
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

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
  }, [
    currentIndicator,
    currentMonth,
    currentYear,
    event,
    isFocus,
    renderEvent,
    dragSelect,
    isDragging.current,
  ])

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
        <div
          className="calendar_body"
          onMouseLeave={(e) => {
            if (isDragging.current) {
              isDragging.current = false
            }
          }}
        >
          {renderBody}
        </div>
      </div>
    </div>
  )
}
