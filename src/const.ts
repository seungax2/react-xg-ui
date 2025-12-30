import React from "react"
import { round, flatMapDeep, filter, map } from "lodash-es"

interface HeaderCommonProps {
  key: any
  title: string
  align: "center" | "left" | "right" | "justify" | undefined
  isDisabled?: boolean
  width?: number
  searchKey?: string
  children?: object[]
}

export const convertViewPointPx = (
  px: number,
  width: number,
  type: "web" | "mobile" = "mobile"
) => {
  if (type === "web") {
    return px
  } else {
    const maxScreenWidth = 600
    const vwViewport = 360
    if (width > maxScreenWidth) {
      return px
    } else {
      const vwContext = px * (100 / vwViewport)
      return round((vwContext / 100) * width, 6)
    }
  }
}

export const useWindowSize = (): number[] => {
  const [windowSize, setWindowSize] = React.useState([0, 0])
  const updateWindowSize = () => {
    setWindowSize([window.innerWidth, window.innerHeight])
  }
  React.useEffect(() => {
    window.addEventListener("resize", updateWindowSize)
    updateWindowSize()
    return () => window.removeEventListener("resize", updateWindowSize)
  }, [])
  return [windowSize[0], windowSize[1]]
}

export const getRenderCols = (headers: object[]) => {
  const getColums: (data: HeaderCommonProps) => void = (
    data: HeaderCommonProps
  ) => {
    if (!data.children || !data.children.length) {
      return data
    }
    return [
      data,
      flatMapDeep(
        map(data.children, (childItem: object) => ({
          ...childItem,
          isGroup: true,
        })),
        getColums
      ),
    ]
  }

  return filter(flatMapDeep(headers, getColums), (col: HeaderCommonProps) => {
    if (col.children) {
      return false
    } else {
      return true
    }
  })
}
