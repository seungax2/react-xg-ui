import React, { CSSProperties } from "react"
import classname from "classnames"
import { getParsed, fillSlider, convertValue, alignIndex } from "./const"

import "./Range.scss"

type DataProps = {
  from: number
  to: number
}
type RangeProps = {
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  style?: CSSProperties
  className?: string
  min?: number
  max?: number
  step?: number
  from: number
  to: number
  onChange: (data: DataProps) => void
  width?: number
  unit?: string
  fromDisabled?: boolean
  toDisabled?: boolean
}

export default function DualRange({
  viewType = "web",
  theme = "xg",
  style,
  className,
  min = 0,
  max = 100,
  step = 1,
  from,
  to,
  onChange,
  width,
  unit,
  fromDisabled = false,
  toDisabled = false,
}: RangeProps) {
  const csStyle: CSSProperties = style || {}

  const toElRef = React.useRef<HTMLInputElement>(null)
  const refTimer = React.useRef<number | null>(null)

  const [fromValue, setFromValue] = React.useState<number>(min)
  const [toValue, setToValue] = React.useState<number>(min)

  const handleChange = (type = "from", value: string | number) => {
    const values = { from: fromValue, to: toValue }
    if (type === "from") {
      const [from, to] = getParsed(value, toValue)
      handleSlider(from, to)

      if (from > to) {
        setFromValue(to)
        values.from = to
      } else {
        setFromValue(from)
        values.from = from
      }
    } else if (type === "to") {
      const [from, to] = getParsed(fromValue, value)
      handleSlider(from, to)

      // from, to 모두 [min]일때 to 를 이동시킬수 있도록 z-index 업
      if (toElRef.current) {
        alignIndex(toElRef.current, from, to, min, fromDisabled, toDisabled)
      }

      if (from <= to) {
        setToValue(to)
        values.to = to
      } else {
        setToValue(from)
        values.to = from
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
    const rangeDistance = max - min
    const fromPosition = _from - min
    const toPosition = _to - min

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
    const _step = step || 1
    const _max = min < max ? max : min
    setFromValue(convertValue(from, _step, _max, min))
    setToValue(convertValue(to, _step, _max, min))

    if (toElRef.current) {
      alignIndex(toElRef.current, from, to, min, fromDisabled, toDisabled)
    }
  }, [from, to, step, min, max])

  React.useEffect(() => {
    handleSlider(fromValue, toValue)
  }, [fromValue, toValue, min, max])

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
          min={min}
          max={max}
          step={step || 1}
          value={fromValue}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange("from", e.target.value)
          }
          disabled={fromDisabled}
        />
        <input
          ref={toElRef}
          className="to"
          type="range"
          min={min}
          max={max}
          step={step || 1}
          value={toValue}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange("to", e.target.value)
          }
          disabled={toDisabled}
        />
      </div>

      <div className="from_to_label">
        <span>
          {fromValue}
          {unit && unit}
        </span>
        <span>
          {toValue}
          {unit && unit}
        </span>
      </div>
    </div>
  )
}
