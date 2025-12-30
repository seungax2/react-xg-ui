import { floor, map, range } from "lodash-es"

export const getParsed = (
  _fromValue: string | number,
  _toValue: string | number
) => {
  return [parseInt(String(_fromValue), 10), parseInt(String(_toValue), 10)]
}

export const fillSlider = (
  el: HTMLInputElement,
  rangeDistance: number,
  fromPosition: number,
  toPosition: number
) => {
  const from = Math.ceil((fromPosition / rangeDistance) * 100)
  const to = (toPosition / rangeDistance) * 100

  if (el) {
    el.style.background = `linear-gradient(
      to right,
      var(--primary-25) 0%,
      var(--primary-25) ${from ? (from > 50 ? from : from + 1) : 0}%,
      var(--primary-100) ${from ? (from > 50 ? from : from + 1) : 0}%,
      var(--primary-100) ${to}%,
      var(--primary-25) ${to}%,
      var(--primary-25) 100%)`
  }
}

export const getTimes = (locale: "ko" | "en", minUnit = 30) => {
  const minList = map(new Array(floor(60 / minUnit)), (_, index: number) => {
    return minUnit * index
  })

  const times: { name: string; value: any; [key: string]: any }[] = []
  map(range(0, 24), (time) => {
    const convertTime = time < 10 ? `0${time}` : time
    if (locale === "ko") {
      map(minList, (min) => {
        if (min === 0) {
          times.push({ name: `${time}시`, value: `${convertTime}00` })
        } else {
          const convertMin = min < 10 ? `0${min}` : min
          times.push({
            name: `${time}시 ${min}분`,
            value: `${convertTime}${convertMin}`,
          })
        }
      })
      if (time === 23) {
        times.push({ name: `24시`, value: `2400` })
      }
    } else {
      map(minList, (min) => {
        if (min === 0) {
          times.push({ name: `${time}:00`, value: `${convertTime}00` })
        } else {
          const convertMin = min < 10 ? `0${min}` : min
          times.push({
            name: `${time}:${min}`,
            value: `${convertTime}${convertMin}`,
          })
        }
      })
      if (time === 23) {
        times.push({ name: `24:00`, value: `2400` })
      }
    }
  })

  return times
}

export const convertValue = (
  value: number,
  step: number,
  max: number,
  min: number
) => {
  if (value || value === 0) {
    const mod = value % step
    if (mod === 0) {
      return value < min ? min : value > max ? max : value
    } else {
      // 본래값에서 나머지를 빼서 step 간격에 값을 맞춰준다
      const downToValue = value - (value % step)
      return downToValue < min ? min : downToValue > max ? max : downToValue
    }
  } else {
    return min
  }
}

export const alignIndex = (
  el: HTMLInputElement,
  from: number,
  to: number,
  min: number,
  fromDisabled: boolean | undefined,
  toDisabled: boolean | undefined
) => {
  if (toDisabled) {
    el.style.zIndex = "0"
  } else {
    if (to <= min) {
      el.style.zIndex = "2"
    } else {
      if (to <= from && fromDisabled) {
        el.style.zIndex = "2"
      } else {
        el.style.zIndex = "0"
      }
    }
  }
}
