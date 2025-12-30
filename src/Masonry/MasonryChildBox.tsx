import React, { ReactNode, CSSProperties } from "react"
import classNames from "classnames"

import "./Masonry.scss"

export type MasonryProps = {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export default function MasonryChildBox({
  children,
  className,
  style,
}: MasonryProps) {
  return (
    <div className={classNames("masonry_item", className)} style={style}>
      {children}
    </div>
  )
}
