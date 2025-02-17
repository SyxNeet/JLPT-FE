import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";

// components
import Breadcrumb from "@/components/Navigation/Breadcrumb";
import {
  Button,
  CheckTreePicker,
  Col,
  Content,
  Input,
  InputGroup,
  Loader,
  Message,
  Pagination,
  Placeholder,
  Row,
  Stack,
} from "rsuite";

// icons
import CloseIcon from "@rsuite/icons/Close";
import SearchIcon from "@rsuite/icons/Search";

// hooks
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import useToggle from "@/hooks/useToggle";
import { useRouter } from "next/router";
import useSWR from "swr";

// others
import PageContainer from "@/components/common/PageContainer";
import { quizService } from "@/services";
import { SEARCH_DELAY_TIME } from "@/utils/constant";
import { debounce } from "lodash-es";
import QuizCard from "@/components/quiz/QuizCard";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales } from "@/config/localeConfig";

const FILTER_BOX_CLASS_NAME = "source-filter-container";

const breadcrumbs = [
  {
    name: "Home",
    url: "/",
    isActive: false,
  },
  {
    name: "Sources",
    url: "/sources",
    isActive: true,
  },
];

function getQueryData(query = {}) {
  const categoryIds = query.category_ids;
  let categoryIdsQuery = null;

  if (categoryIds) {
    categoryIdsQuery =
      categoryIds instanceof Array ? categoryIds : [categoryIds];
  }

  return {
    ...(query.keyword ? { keyword: query.keyword } : {}),
    ...(query.page ? { page: query.page } : {}),
    ...(categoryIdsQuery ? { category_ids: categoryIdsQuery } : {}),
  };
}

function formatQuery(query = {}) {
  return { ...query };
}

export async function getServerSideProps({ query, locale }) {
  const translation = await serverSideTranslations(
    locale,
    combineListLocales()
  );

  return {
    props: {
      query,
      ...translation,
    },
  };
}

function SourcesPage({ query }) {
  const router = useRouter();

  const [sourceListQuery, setCourseListQuery] = useState(() =>
    getQueryData(query)
  );

  const [searchKey, setSearchKey] = useState(query.keyword || "");

  const {
    data: { data: sourceList, totalPage } = {},
    error: courseListError,
    isLoading: sourceListIsLoading,
  } = useSWR(["sourceList", sourceListQuery], () =>
    quizService.searchQuiz(formatQuery(sourceListQuery))
  );

  const [showFilter, toggleShowFilter] = useToggle(false);
  const [filterBoxMetric, setFilterBoxMetric] = useState({ width: "0px" });

  const screenSize = useScreenSize();

  const maxPageButtons = useMemo(() => {
    // default in mobile
    let size = 5;

    if (screenSize.isGreaterThan.lg) {
      size = 9;
    } else if (screenSize.isGreaterThan.md) {
      size = 7;
    }

    return size;
  }, [screenSize.isGreaterThan]);

  const delaySearchByKeyword = useMemo(
    () =>
      debounce((value) => {
        setCourseListQuery((query) => ({ ...query, keyword: value, page: 1 }));
      }, SEARCH_DELAY_TIME),
    []
  );


  const handleChangeSearchKeyword = (value) => {
    setSearchKey(value);
    delaySearchByKeyword(value);
  };

  const handleToggleFilter = () => {
    if (screenSize.isSmallerThan.lg) {
      toggleShowFilter();
    }
  };

  const filterBoxFooter = () => {
    // only render in lg and smaller screen
    if (screenSize.isGreaterThan.lg) {
      return null;
    }

    return (
      <Stack justifyContent="flex-end" className="p-3">
        <Button onClick={handleToggleFilter} endIcon={<CloseIcon />}>
          Close
        </Button>
      </Stack>
    );
  };

  const renderSourceList = () => {
    if (sourceListIsLoading) {
      // TODO: Improve loading card placeholder
      return (
        <div>
          <Placeholder.Paragraph rows={8} />
          <Loader backdrop content="loading..." vertical />
        </div>
      );
    }

    if (!sourceList?.length) {
      return (
        <Message showIcon type="info" header="No Results Found">
          Sorry, no results match your selected search/filter criteria. Please
          try again with different criteria.
        </Message>
      );
    }

    return (
      <div className="source-list-grid">
        {sourceList.map((item) => (
          <QuizCard key={item.id} {...item} />
        ))}
      </div>
    );
  };

  const handleChangePage = (page) => {
    const newQuery = {
      ...sourceListQuery,
      page,
    };

    setCourseListQuery(newQuery);
  };

  const handleChangeFilterCategory = (value) => {
    setCourseListQuery((query) => ({
      ...query,
      category_ids: value.flat(),
      page: 1,
    }));
  };
  useEffect(() => {
    router.push({
      pathname: router.pathname,
      query: sourceListQuery,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceListQuery]);

  useEffect(() => {
    // hide filter in md & lower devices ann show it in large device by default
    toggleShowFilter(screenSize.isGreaterThan.md);

    const caculateFilterBoxMetric = () => {
      const filterBox = document.querySelector(`.${FILTER_BOX_CLASS_NAME}`);

      if (filterBox) {
        setFilterBoxMetric({
          width: `${filterBox.offsetWidth || 0}px`,
        });
      }
    };

    caculateFilterBoxMetric();

    window.addEventListener("resize", caculateFilterBoxMetric);

    return () => window.removeEventListener("resize", caculateFilterBoxMetric);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenSize.breakpoint]);

  const renderPagination = () => {
    return sourceList?.length ? (
      <Stack justifyContent="center">
        <Pagination
          className="mt-4"
          first
          last
          prev={screenSize.isGreaterThan.md}
          next={screenSize.isGreaterThan.md}
          size="sm"
          total={totalPage}
          limit={1}
          activePage={+(sourceListQuery.page || 1)}
          onChangePage={handleChangePage}
          boundaryLinks
          ellipsis
          maxButtons={maxPageButtons}
        />
      </Stack>
    ) : null;
  };

  return (
    <PageContainer
      className="full-height"
      metaData={{
        title: "Search sources",
        isFollow: true,
        canonicalUrl: `https://xmentor.vn/vi/sources`,
     }}
    >
      <div className="bg-gradient-5 pt-4 pb-5">
        <Content className="container">
          <Breadcrumb items={breadcrumbs} />
          <Stack justifyContent="center">
            <InputGroup inside>
              <Input
                placeholder="Search courses name..."
                value={searchKey}
                onChange={handleChangeSearchKeyword}
                style={{ width: 360 }}
              />
              <InputGroup.Button>
                <SearchIcon />
              </InputGroup.Button>
            </InputGroup>
          </Stack>
        </Content>
      </div>

      <Content className="container mt-3 mb-5">
        <Row>
          <Col xs={24} md={24} lg={18}>
            <div className="ps-lg-3">{renderSourceList()}</div>
            {renderPagination()}
          </Col>
        </Row>
      </Content>
    </PageContainer>
  );
}

export default SourcesPage;
