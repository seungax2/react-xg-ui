import React, { CSSProperties, ReactElement } from "react"
import classname from "classnames"
import Datepicker from "./Datepicker"
import { Icon } from "../Icon"
import { Modal } from "../Modal"
import { common } from "../locale/resouces"
import { formatDate, getTimeFormat } from "./const"

import "./Calendar.scss"

type DurationDatepickerProps = {
  startDate: Date | undefined
  endDate: Date | undefined
  onChange: (start: Date | undefined, end: Date | undefined) => void
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  type?: "day" | "month" | "year" | "time"
  style?: CSSProperties
  className?: string
  left?: number | string
  right?: number | string
  bottom?: number | string
  top?: number | string
  locale?: "ko" | "en"
  format?: string
  forFilter?: boolean
  disabled?: boolean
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
export default function DurationDatepicker({
  viewType = "web",
  theme = "xg",
  size = "md",
  type,
  style,
  className,
  onChange,
  startDate,
  endDate,
  left,
  right,
  bottom,
  top,
  locale = "ko",
  format,
  forFilter = false,
  disabled = false,
}: DurationDatepickerProps) {
  const csStyle: CSSProperties = style || {}

  const convertFormat = format?.split(" ")[0] || format
  const [isOpenBody, setIsOpenBody] = React.useState<boolean>(false)
  const [modalStartDate, setModalStartDate] = React.useState<Date | undefined>(
    undefined
  )
  const [modalEndDate, setModalEndDate] = React.useState<Date | undefined>(
    undefined
  )

  const [confirmDate, setConfirmDate] = React.useState<{
    start: Date | undefined
    end: Date | undefined
  }>({
    start: undefined,
    end: undefined,
  })

  const toggleDropbox = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.MouseEvent<HTMLDivElement>
      | React.TouchEvent<HTMLDivElement>
  ) => {
    e.preventDefault()
    setIsOpenBody(!isOpenBody)
  }

  const renderSelectedDate = React.useMemo(() => {
    const { start, end } = confirmDate

    let placeholder = "yyyy.mm.dd"
    switch (type) {
      case "year":
        placeholder = "yyyy"
        break
      case "month":
        placeholder = "yyyy.mm"
        break
      case "day":
        placeholder = "yyyy.mm.dd"
        break
      case "time":
        placeholder = "yyyy.mm.dd hh:mm"
        break
    }

    let startTime = ""
    let endTime = ""

    if (start) {
      startTime = ` ${getTimeFormat(start.getHours(), "hh")}:${getTimeFormat(
        start.getMinutes(),
        "mm"
      )}`
    }

    if (end) {
      endTime = ` ${getTimeFormat(end.getHours(), "hh")}:${getTimeFormat(
        end.getMinutes(),
        "mm"
      )}`
    }

    const formatStart = start
      ? `${formatDate(start, type, format)}${type === "time" ? startTime : ""}`
      : format || placeholder
    const formatEnd = end
      ? `${formatDate(end, type, format)}${type === "time" ? endTime : ""}`
      : format || placeholder

    return `${formatStart} ~ ${formatEnd}`
  }, [confirmDate, type, format])

  React.useEffect(() => {
    setConfirmDate({
      start: startDate,
      end: endDate,
    })
    setModalStartDate(startDate)
    setModalEndDate(endDate)
  }, [startDate, endDate])

  React.useEffect(() => {
    if (disabled) {
      setIsOpenBody(false)
    }
  }, [disabled])

  return (
    <div
      className={classname(
        "datepicker_container",
        "datepicker",
        theme,
        size,
        className,
        viewType
      )}
      style={csStyle}
    >
      <div
        className={classname(
          "datepicker_toggle_button",
          "has_icon",
          isOpenBody && "focus",
          disabled && "disabled"
        )}
        onClick={(e) => toggleDropbox(e)}
      >
        <span
          className={classname(
            confirmDate.start || confirmDate.end ? "" : "placeholder"
          )}
        >
          {renderSelectedDate}
        </span>
        <Icon
          viewType={viewType}
          id="calendar24"
          width={24}
          height={24}
          viewBox={"0 0 24 24"}
          fill={isOpenBody ? "var(--grey-80)" : "var(--grey-50)"}
        />
      </div>

      <div
        className={classname(
          "datepicker_body",
          "duration_datepicker_modal",
          viewType,
          isOpenBody && "open"
        )}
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
        <Modal
          locale={locale}
          isShow={isOpenBody}
          viewType={viewType}
          theme={theme}
          className="datepicker_modal_paper"
          isShowCloseIcon
          close={() => {
            setIsOpenBody(false)
          }}
          type={"paper"}
          isShowDimm={viewType === "web" ? false : true}
          title={common["select_a_period"][locale || "ko"]}
          buttonList={["confirm", "reset"]}
          confirm={() => {
            // disabled 처리를 했지만 한번더 체크 후 얼럿
            const convertStart = modalStartDate
              ? type === "time"
                ? modalStartDate
                : new Date(modalStartDate.setHours(0, 0, 0, 0))
              : modalStartDate
            const convertEnd = modalEndDate
              ? type === "time"
                ? modalEndDate
                : new Date(modalEndDate.setHours(0, 0, 0, 0))
              : modalStartDate

            if (
              convertStart &&
              convertEnd &&
              convertStart.getTime() > convertEnd.getTime()
            ) {
              alert("시작날짜를 확인해주세요.")
            } else {
              setIsOpenBody(false)
              onChange(convertStart, convertEnd)
            }
          }}
          reset={() => {
            setModalStartDate(forFilter ? undefined : confirmDate.start)
            setModalEndDate(forFilter ? undefined : confirmDate.end)
          }}
          // style={{ width: '100%' }}
        >
          <div
            className={classname(
              "duration_datepickers_wrap",
              type === "time" && "flex_column"
            )}
          >
            {/* modalStartDate를 new Date 로 한번 더 감싸주어야 세팅된 시,분이 날라가지 않는다 */}
            <Datepicker
              viewType={viewType}
              theme={theme}
              date={modalStartDate ? new Date(modalStartDate) : modalStartDate}
              onChange={(date) => {
                setModalStartDate(date)
              }}
              isShowIcon={false}
              isDuration="start"
              disabledDate={
                modalEndDate ? new Date(modalEndDate) : modalEndDate
              }
              type={type || "day"}
              format={convertFormat}
              locale={locale}
            ></Datepicker>
            <span>~</span>
            <Datepicker
              viewType={viewType}
              theme={theme}
              right={type === "time" ? "auto" : 0}
              date={modalEndDate ? new Date(modalEndDate) : modalEndDate}
              onChange={(date) => {
                setModalEndDate(date)
              }}
              isShowIcon={false}
              isDuration="end"
              disabledDate={
                modalStartDate ? new Date(modalStartDate) : modalStartDate
              }
              type={type || "day"}
              format={convertFormat}
              locale={locale}
            ></Datepicker>
          </div>
        </Modal>
      </div>
    </div>
  )
}
