import React, { CSSProperties } from "react"
import classname from "classnames"
import { findIndex } from "lodash-es"
import { getTimes, getParsed, fillSlider, alignIndex } from "./const"

import "./Range.scss"

type DataProps = {
  from: ItemProps
  to: ItemProps
}
type ItemProps = { name: string; value: any; [key: string]: any }
type OptionRangeProps = {
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  style?: CSSProperties
  locale?: "ko" | "en"
  className?: string
  from: ItemProps
  to: ItemProps
  onChange: (data: DataProps) => void
  width?: number
  customOptions: ItemProps[]
  fromDisabled?: boolean
  toDisabled?: boolean
  minUnit?: number
}

/**
 * type ItemProps = { name: string; value: any; [key: string]: any }
 *
 * minUnit = 60/[minUnit] 시 나머지가 0이 나오는 값(ex. 5,10,15,20,30 분) 으로 쓸것을 권장
 */
export default function TimeRange({
  viewType = "web",
  theme = "xg",
  style,
  locale = "ko",
  className,
  from,
  to,
  onChange,
  width,
  customOptions,
  fromDisabled = false,
  toDisabled = false,
  minUnit = 30,
}: OptionRangeProps) {
  const csStyle: CSSProperties = style || {}

  const toElRef = React.useRef<HTMLInputElement>(null)
  const refTimer = React.useRef<number | null>(null)

  const [options, setOptions] = React.useState<ItemProps[]>(
    customOptions ? customOptions : getTimes(locale || "ko", minUnit)
  )
  const [fromValue, setFromValue] = React.useState<number>(0)
  const [toValue, setToValue] = React.useState<number>(0)

  const handleChange = (type = "from", value: string | number) => {
    const values = { from: options[fromValue], to: options[toValue] }
    if (type === "from") {
      const [from, to] = getParsed(value, toValue)
      handleSlider(from, to)

      if (from > to) {
        setFromValue(to)
        values.from = options[to]
      } else {
        setFromValue(from)
        values.from = options[from]
      }
    } else if (type === "to") {
      const [from, to] = getParsed(fromValue, value)
      handleSlider(from, to)

      // from, to 모두 [min]일때 to 를 이동시킬수 있도록 z-index 업
      if (toElRef.current) {
        alignIndex(toElRef.current, from, to, 0, fromDisabled, toDisabled)
      }

      if (from <= to) {
        setToValue(to)
        values.to = options[to]
      } else {
        setToValue(from)
        values.to = options[from]
      }
    }

    // debounce 처리
    if (refTimer.current !== null) {
      // 계속 액션중임으로 타이머리셋하고 새로 등록
      window.clearTimeout(refTimer.current)
      refTimer.current = null
    }
    refTimer.current = window.setTimeout(() => {
      onChange(values)
    }, 500)
  }

  const handleSlider = (_from: number, _to: number) => {
    const rangeDistance = options.length
    const fromPosition = _from
    const toPosition = _to

    if (toElRef && toElRef.current) {
      fillSlider(toElRef.current, rangeDistance, fromPosition, toPosition)
    }
  }

  React.useEffect(() => {
    // cleanup
    return () => {
      if (refTimer.current !== null) {
        window.clearTimeout(refTimer.current)
      }
    }
  }, [])

  React.useEffect(() => {
    const _from = from ? findIndex(options, { value: from.value }) : 0
    const _to = to
      ? findIndex(options, { value: to.value })
      : options.length
      ? options.length - 1
      : 0
    setFromValue(_from)
    setToValue(_to)

    if (toElRef.current) {
      alignIndex(toElRef.current, _from, _to, 0, fromDisabled, toDisabled)
    }
  }, [from, to])

  React.useEffect(() => {
    handleSlider(fromValue, toValue)
  }, [fromValue, toValue])

  return (
    <div
      className={classname("range_container", theme, className, viewType)}
      style={{
        ...csStyle,
        width: width ? width : viewType === "web" ? "200px" : "55.556vw",
      }}
    >
      <div className="sliders_control">
        <input
          className="from"
          type="range"
          min={0}
          max={options.length - 1}
          value={fromValue}
          onChange={(e) => handleChange("from", e.target.value)}
          disabled={fromDisabled}
        />
        <input
          ref={toElRef}
          className="to"
          type="range"
          min={0}
          max={options.length - 1}
          value={toValue}
          onChange={(e) => handleChange("to", e.target.value)}
          disabled={toDisabled}
        />
      </div>
      <div className="from_to_label">
        <span>{options[fromValue]?.name}</span>
        <span>{options[toValue]?.name}</span>
      </div>
    </div>
  )
}
