import { range, map } from "lodash-es"

export const formatDate = (
  date: Date,
  endPoint = "day",
  format: string | undefined
) => {
  let d = new Date(date),
    month = "" + (d.getMonth() + 1),
    day = "" + d.getDate(),
    year = d.getFullYear()

  const orderFormat = (earchFormat: string) => {
    const firstChar = earchFormat.toLowerCase()[0]
    switch (firstChar) {
      case "y":
        return getYearFormat(year, earchFormat)
      case "m":
        return getMonthFormat(month, earchFormat)
      case "d":
        return getDayFormat(day, earchFormat)
    }
  }

  const reg = /[\{\}\[\]\/?.,;:|\)*~`!^\-_+<>@\#$%&\\\=\(\'\"]/gi
  const point: string = format?.match(reg)?.[0] || "."
  let eachFormats: string[] = []

  switch (endPoint) {
    case "year":
      return getYearFormat(year, format || "yyyy")
    case "month":
      eachFormats = format?.split(point) || ["yyyy", "mm"]
      return [orderFormat(eachFormats[0]), orderFormat(eachFormats[1])].join(
        point
      )
    case "day":
      eachFormats = format?.split(point) || ["yyyy", "mm", "dd"]
      return [
        orderFormat(eachFormats[0]),
        orderFormat(eachFormats[1]),
        orderFormat(eachFormats[2]),
      ].join(point)
    default:
      return [
        getYearFormat(year, "yyyy"),
        getMonthFormat(month, "mm"),
        getDayFormat(day, "dd"),
      ].join(point)
  }
}

export const getYearFormat = (year: number, format: string) => {
  switch (format) {
    case "yyyy":
    case "YYYY":
      return year
    case "YY":
    case "yy":
      return year.toString().slice(-2)
    default:
      return year
  }
}

export const getMonthFormat = (month: string, format: string) => {
  switch (format) {
    case "MM":
    case "mm":
      if (month.length < 2) month = "0" + month
      return month
    case "M":
    case "m":
      return month
    default:
      return month
  }
}

export const getDayFormat = (day: string, format: string) => {
  switch (format) {
    case "DD":
    case "dd":
      if (day.length < 2) day = "0" + day
      return day
    case "D":
    case "d":
      return day
    default:
      return day
  }
}

/**
 * 지정된 날짜가 포함된 달의 행렬을 반환
 * 6주 데이터, 인접한 달포함
 * @param date
 * @returns
 */
export const getMonthDays = (date: Date = new Date()) => {
  let monthDays: Date[][] = []
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  let day = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - firstDay.getDay()
  )

  for (let weekcount = 0; weekcount < 6; weekcount++) {
    monthDays[weekcount] = []
    for (let weekday = 0; weekday < 7; weekday++) {
      monthDays[weekcount][weekday] = new Date(day)
      day = new Date(day.setDate(day.getDate() + 1))
    }
  }

  return monthDays
}

export const getTimeFormat = (value: number, type: string) => {
  return value < 10 ? "0" + value : value || type
}

export const MONTH_NAMES = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
]

export const DAY_TIME = 86400000 // d : 60*60*24*1000
export const CALENDAR_FULL_NAMES = [
  "sunday",
  "monday",
  "tuseday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
]
export const WEEK_NAMES = ["su", "mo", "tu", "we", "th", "fr", "sa"]

export const HOUR_OPTIONS = map(range(0, 24, 1), (time: number) => {
  const value = time < 10 ? "0" + time : String(time)
  return { value: time, name: value }
})

export const MINUTE_OPTIONS = map(range(0, 60, 1), (time: number) => {
  const value = time < 10 ? "0" + time : String(time)
  return { value: time, name: value }
})
