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
  SelectPicker,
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
import { quizService, courseService } from "@/services";
import { SEARCH_DELAY_TIME } from "@/utils/constant";
import { debounce } from "lodash-es";
import QuizCard from "@/components/quiz/QuizCard";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales } from "@/config/localeConfig";

import { useBodyClass } from "@/hooks/useBodyClass";
import { useHeaderClass } from "@/hooks/useHeaderClass";
import QuizCardOfCourse from "@/components/quiz/QuizCardOfCourse";
import { authService } from "@/services";

const FILTER_BOX_CLASS_NAME = "source-filter-container";

const levelOptions = [
  { label: "N1", value: "N1" },
  { label: "N2", value: "N2" },
  { label: "N3", value: "N3" },
  { label: "N4", value: "N4" },
  { label: "N5", value: "N5" },
];

// Tạo mảng năm từ 1970 đến năm hiện tại
  const currentYear = new Date().getFullYear();
  const yearOptions = [];
  for (let year = 1970; year <= currentYear; year++) {
      yearOptions.push({ label: year.toString(), value: year.toString() });
  }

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
  return {
    ...(query.page ? { page: query.page } : {}),
    ...(query.level ? { level: query.level } : {}),
    ...(query.year ? { year: query.year } : {}),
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
  const [selectedLevel, setSelectedLevel] = useState(query.level || null);
  const [selectedYear, setSelectedYear] = useState(query.year || null);
  const [yearOptions, setYearOptions] = useState([]);

  // const {
  //   data: { data: courceList} = {},
  //   error: courseListError,
  //   isLoading: courceListIsLoading,
  // } = useSWR(["courceList"], () =>
  //   courseService.getTrendingCourses(formatQuery())
  // );

  const {
    data: { data: sourceList, totalPage } = {},
    error: sourseListError,
    isLoading: sourceListIsLoading,
  } = useSWR(["sourceList", sourceListQuery], () =>
    quizService.searchQuiz(formatQuery(sourceListQuery))
  );

  const {
    data: { data: sourceListLevel, totalPageLevel } = {},
    error: sourseListLevelError,
    isLoading: sourceListLevelIsLoading,
  } = useSWR(["sourceListLevel"], () =>
    courseService.getCoursesByUserLevel(formatQuery())
  );

  const [showFilter, toggleShowFilter] = useToggle(false);
  const [filterBoxMetric, setFilterBoxMetric] = useState({ width: "0px" });

  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md; // Determine if user is on mobile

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

  const [isSearchButtonDisabled, setIsSearchButtonDisabled] = useState(true);
  const [showSourceList, setShowSourceList] = useState(false);

  const handleChangeLevel = async (value) => {
    setSelectedLevel(value);
    setIsSearchButtonDisabled(!value);
  
    const availableYears = await fetchAvailableYears(value);
    const yearOptions = availableYears.map((year) => ({ label: year.toString(), value: year.toString() }));
    setYearOptions(yearOptions);
  };
  
  const handleChangeYear = (value) => {
    setSelectedYear(value);
  };
  
  const handleSearchButtonClick = async () => {
      // Check if user is logged in
    const user = await authService.getUserInfo();

    if (!user) {
      router.push('/authen/sign-in');
      return;
    }

    setShowSourceList(true);
    setCourseListQuery((query) => {
      const newQuery = { ...query, level: selectedLevel, page: 1 };
      if (selectedYear) {
        newQuery.year = selectedYear;
      } else {
        delete newQuery.year; // Remove the year parameter if no year is selected
      }
      return newQuery;
    });
  
    // Reset state after search
    // setSelectedYear(null);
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

  // MINH HỌA CHO CÁC KHÓA HỌC PHỔ BIẾN
  // const renderTrendingCourceList = () => {
  //   if (courceListIsLoading) {
  //     // TODO: Improve loading card placeholder
  //     return (
  //       <div>
  //         <Placeholder.Paragraph rows={8} />
  //         <Loader backdrop content="loading..." vertical />
  //       </div>
  //     );
  //   }

  //   if (!courceList?.length) {
  //     return (
  //       <Message showIcon type="info" header="No Results Found" className="pt-3">
  //         Chưa có khóa học.
  //       </Message>
  //     );
  //   }
  //   const limitedSourceList = courceList;

  //   return (
  //     <div className="source-list-grid" style={{gap: "50px"}}>
  //       {limitedSourceList.map((item) => (
  //         <QuizCardOfCourse 
  //           key={item.id} 
  //           {...item} 
  //           useExamMobile={isMobile} // Pass flag to use mobile URL when on mobile
  //         />
  //       ))}
  //     </div>
  //   );
  // };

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
        <Message showIcon type="info" header="No Results Found" className="pt-3">
          Chưa có khóa học.
        </Message>
      );
    }

    return (
      <div className="source-list-grid" style={{gap: "50px"}}>
        {sourceList.map((item) => (
          <QuizCard 
            key={item.id} 
            {...item} 
            useExamMobile={isMobile} // Pass flag to use mobile URL when on mobile
          />
        ))}
      </div>
    );
  };

  const renderSourceListForLevel = () => {
    if (sourceListLevelIsLoading) {
      // TODO: Improve loading card placeholder
      return (
        <div>
          <Placeholder.Paragraph rows={8} />
          <Loader backdrop content="loading..." vertical />
        </div>
      );
    }

    if (!sourceListLevel?.length) {
      return (
        <Message showIcon type="info" header="No Results Found" className="pt-3">
          Chưa có khóa học.
        </Message>
      );
    }

    return (
      <div className="source-list-grid" style={{gap: "50px"}}>
        {sourceListLevel.map((item) => (
          <QuizCardOfCourse 
            key={item.id} 
            {...item} 
            useExamMobile={isMobile} // Pass flag to use mobile URL when on mobile
          />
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
          className="mt-4 bg-white"
          style={{borderRadius: '20px'}}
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

  useHeaderClass("header-colored");
  useBodyClass(!isMobile ? "background-course" : null);

  const handlePayment = () => {
    router.push({
      pathname: "/payment",
    });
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
      {isMobile ? (
        <span
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "rgba(0, 0, 0, 1)",
            textAlign: "center",
            padding: "10px 0px",
          }}
          className="d-flex justify-content-center align-items-center"
        >
          Tìm kiếm đề thi
        </span>
      ) : null}
      <div
        className={isMobile ? "container-search-mobile" : "container-search"}
      >
        <div
          className="pt-2 pb-4"
          style={{
            background: "#3E67D6", // Áp dụng chung
            ...(isMobile && {
              width: "100%",
              maxWidth: "450px",
              borderRadius: "15px",
              margin: "0 20px 20px 20px",
            }),
          }}
        >
          <Content className="container source-list-grid-fillter ">
            {/* <Breadcrumb items={breadcrumbs} /> */}
            {/* <Stack justifyContent="center">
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
            </Stack> */}
            <SelectPicker
              data={levelOptions}
              value={selectedLevel}
              onChange={handleChangeLevel}
              placeholder="Chọn cấp độ"
              style={{ width: 300 }}
            />
            <SelectPicker
              data={yearOptions}
              value={selectedYear}
              onChange={handleChangeYear}
              placeholder="Chọn năm thi"
              style={{ width: 300 }}
            />
            <Button
              onClick={handleSearchButtonClick}
              disabled={isSearchButtonDisabled}
              style={{
                width: "300px",
                background: "#FF3939",
                color: "white",
                maxWidth: "100%",
              }}
            >
              Tìm kiếm
            </Button>
          </Content>
        </div>
      </div>
      {/* Quảng cáo */}
      {isMobile ? (
        <Content className="container">
          <div className="d-flex justify-content-center">
            <div className="container-banner">
              <div className="d-flex flex-column">
                {/* Image Section */}
                <img
                  className="banner-image"
                  src="/images/banner-payment-2.png"
                  alt="Payment"
                  loading="lazy"
                />

                {/* Content Section */}
                <div className="payment-list-grid p-4 ">
                  {/* Gói T7 */}
                  <div
                    className={` card-payment-1 p-2 `}
                    // onClick={() => setSelectedPackage("Gói T7")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="order-details-card">
                      <p className="text-name">Gói T7</p>
                      <div className="text-align-end-1">
                          <span className="text-price-1">JP¥835</span>
                          <p className="text-date">
                            Sử dụng đến 15/07 hoặc 15/12
                          </p>
                      </div>
                    </div>
                  </div>

                  {/* Gói T7+12 */}
                  <div
                    className={` card-payment-2 p-2 `}
                    // onClick={() => setSelectedPackage("Gói T7+12")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="order-details-card">
                      <p className="text-name">Gói T7+12</p>
                      <div>
                        <span className="text-price-2">JP¥1335</span>
                        <p className="text-date">Sử dụng đến 15/07</p>
                      </div>
                    </div>
                  </div>

                  {/* Gói Trọn Đời */}
                  <div
                    className={` card-payment-3 p-2 `}
                    // onClick={() => setSelectedPackage("Gói Trọn Đời")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="order-details-card">
                      <p className="text-name">Gói Trọn Đời</p>
                      <div>
                        <span className="text-price-3">JP¥1835</span>
                        <p className="text-date">Sử dụng vĩnh viễn</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="text-center text-run marquee"
                  style={{
                    background: "rgba(0, 177, 79, 1)",
                    borderRadius: "0 0 30px 30px",
                  }}
                >
                  <span
                    className="text-white"
                    style={{
                      fontWeight: "700",
                      fontSize: "23px",
                      lineHeight: "35.16px",
                      letterSpacing: "0%",
                      textAlign: "center",
                    }}
                  >
                    Giảm thêm 5% khi chuyển khoản qua ngân hàng Việt Nam
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="d-flex justify-content-center">
            <Button
              appearance="primary"
              className="button-type-2 btn-payment"
              onClick={handlePayment}
            >
              <span>Đăng ký ngay!</span>
            </Button>
          </div>
        </Content>
      ) : null}
      <Content
        className="container"
        style={{
          backgroundImage: !isMobile ? "url('/images/banner-qc.png')" : undefined,
          backgroundSize: !isMobile ? "cover" : "contain",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          width: !isMobile ? "100%" : undefined,
          transition: "transform 0.3s ease-in-out",
        }}
        onMouseEnter={() => {
          if (isMobile) {
            document.querySelector(".container").style.transform = "scale(1.05)";
          }
        }}
        onMouseLeave={() => {
          if (isMobile) {
            document.querySelector(".container").style.transform = "scale(1)";
          }
        }}
      >
        <Row
          className="d-flex justify-content-center align-items-center"
          style={isMobile ? {} : { minHeight: "480px" }}
        >
          <Col xs={24} md={24} lg={18}>
            <div className="ps-lg-3">
              {showSourceList ? renderSourceList() : <div></div>}
            </div>
          </Col>
        </Row>
      </Content>

      <div
        className="pt-4 pb-3 bg-white d-flex justify-content-center align-items-center"
        style={{ height: "150px" }}
      >
        <p style={{ fontSize: "xx-large", fontWeight: "bold" }}>
          Kho đề thi JLPT Các Năm
        </p>
      </div>

      <Content className="container mt-3 " style={{ paddingBottom: "5rem" }}>
        <Row className="d-flex justify-content-center">
          <Col xs={24} md={24} lg={18}>
            <div className="ps-lg-3">{renderSourceListForLevel()}</div>
          </Col>
        </Row>
      </Content>
    </PageContainer>
  );
}

const fetchAvailableYears = async (level) => {
  const response = await quizService.getAvailableYears(level);
  return response; // Assuming the API returns an array of years
};

export default SourcesPage;
