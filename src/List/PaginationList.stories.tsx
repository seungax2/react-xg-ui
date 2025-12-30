import React from "react"
import type { StoryObj } from "@storybook/react"
import PaginationList from "./PaginationList"
import { filter, map, range, slice } from "lodash-es"
import { Input } from "../Input"

const meta = {
  title: "component/List/PaginationList",
  parameters: {
    componentSubtitle: "서버사이드 버튼형 페이징 리스트를 위한 컴포넌트",
  },
  tags: ["autodocs"],
  argTypes: {},
  component: PaginationList,
}

export default meta
type Story = StoryObj<typeof PaginationList>
type ResponseProps = {
  [key: string]: any
}
type ServersideFnProps = {
  limit: number
  page: number
  [key: string]: any
}

const optionTestData = map(range(0, 50, 1), (id) => {
  return {
    value: id,
    name: `option ${id}`,
  }
})

const PaginationListWithHooks = (args: any) => {
  const [searchText, setSearchText] = React.useState(
    args.noDataView ? "검색어" : ""
  )
  const [isReset, setIsReset] = React.useState(false)

  const getSelectData = ({
    page,
    limit,
    searchTextData,
  }: ServersideFnProps) => {
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit

    const filterData = filter(
      optionTestData,
      (item) => !!(item?.name.indexOf(searchTextData?.name || "") > -1)
    )

    return new Promise<ResponseProps>(function (resolve, reject) {
      isReset && setIsReset(false)
      const data = slice(filterData, startIndex, endIndex)
      resolve({
        total: filterData.length,
        testList: data,
      })
    })
  }

  const renderItem = (item: ResponseProps) => {
    return (
      <div
        style={{
          height: "52px",
          padding: "4px",
        }}
      >
        <span
          style={{
            background: "rgba(247, 243, 255, 1)",
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            borderRadius: "8px",
          }}
        >
          {item.name}
        </span>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {args.hasSearchData && (
        <Input
          size="md"
          value={searchText}
          onChange={({ value }) => setSearchText(value || "")}
          style={{ flexGrow: 1 }}
          placeholder="검색어를 입력해주세요."
        />
      )}

      <PaginationList
        {...args}
        isInit={true}
        isReset={isReset}
        primaryKey="value"
        totalKey={"total"}
        dataKey={"testList"}
        serverSideFn={getSelectData}
        searchData={{ name: searchText }}
        renderItem={(item) => {
          return renderItem(item)
        }}
        maxRow={4}
      />
    </div>
  )
}

export const Default: Story = {
  render: (args) => PaginationListWithHooks(args),
  args: {},
}

export const Search: Story = {
  render: (args) => PaginationListWithHooks(args),
  args: {
    hasSearchData: true,
    searchDataObjectName: "searchTextData",
  },
}

export const TopPagination: Story = {
  render: (args) => PaginationListWithHooks(args),
  args: {
    isTopPagination: true,
  },
}

export const CustomNoDataView: Story = {
  render: (args) => PaginationListWithHooks(args),
  args: {
    hasSearchData: true,
    searchDataObjectName: "searchTextData",
    noDataView: <div>NO DATA</div>,
  },
}
