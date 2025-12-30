import React, { ReactNode, CSSProperties, ReactElement } from "react"
import classNames from "classnames"
import { map } from "lodash-es"
import { Loader } from "../Loader"
import { useWindowSize } from "../const"

import "./Masonry.scss"

export type MasonryProps = {
  children: ReactElement | ReactElement[]
  gap?: number
  columnWidth?: number
  gridRowHeight?: number
  style?: CSSProperties
}

export default function Masonry({
  children,
  gap = 24,
  columnWidth = 350,
  gridRowHeight = 10,
  style = {},
}: MasonryProps) {
  const halfGap = Math.floor(gap / 2)
  const refTimer = React.useRef<number | null>(null)
  const masonlyContainerEl = React.useRef<HTMLDivElement>(null)

  const [width, height] = useWindowSize()
  const [isInit, setIsInit] = React.useState(false)
  const [isRendering, setIsRendering] = React.useState(false)
  const [containerWidth, setContainerWidth] = React.useState<number>(0)
  const [containerHeight, setContainerHeight] = React.useState<number>(0)

  React.useEffect(() => {
    // cleanup
    return () => {
      setIsInit(false)
      setIsRendering(false)
      setContainerWidth(0)
      setContainerHeight(0)

      if (refTimer.current !== null) {
        window.clearTimeout(refTimer.current)
      }
    }
  }, [])

  React.useEffect(() => {
    if (isInit) {
      setIsRendering(true)
      if (refTimer.current !== null) {
        window.clearTimeout(refTimer.current)
        refTimer.current = null
      }
      refTimer.current = window.setTimeout(() => {
        if (masonlyContainerEl.current) {
          setContainerWidth(masonlyContainerEl.current.clientWidth)
        }
      }, 500)
    } else {
      setIsInit(true)
    }
  }, [width])

  React.useEffect(() => {
    const container = masonlyContainerEl.current
    if (isInit && container) {
      map(
        container.querySelectorAll(".masonry_item") as NodeListOf<HTMLElement>,
        (item) => {
          item.style.gridRowEnd = `span ${Math.floor(
            (item.clientHeight + gap) / gridRowHeight
          )}`
          item.style.margin = `${halfGap}px`
        }
      )
      window.setTimeout(() => {
        setContainerHeight(container.clientHeight || 0)
        setIsRendering(false)
      }, 300)
    }
  }, [isInit, containerWidth, gap, gridRowHeight])

  return (
    <div
      className={classNames("masonry_container", isRendering && "is_rendering")}
      ref={masonlyContainerEl}
      style={{
        margin: `${halfGap * -1}px 0 0 ${halfGap * -1}px`,
        gridTemplateColumns: `repeat(auto-fill, ${columnWidth}px)`,
        gridAutoRows: `${gridRowHeight}px`,
        ...style,
      }}
    >
      {React.Children.map(children, (child: ReactNode) => {
        return child
      })}
      {isRendering && (
        <div className="loading_wrap">
          <Loader size="lg" />
        </div>
      )}
    </div>
  )
}
