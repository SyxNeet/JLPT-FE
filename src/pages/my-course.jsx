import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Button,
  Loader,
  Message,
  Pagination,
  Panel,
  Placeholder,
  Stack,
} from "rsuite";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import NavLink from "@/components/Navigation/NavLink";
import PageContainer from "@/components/common/PageContainer";
import { courseService } from "@/services";
import useSWR from "swr";
import { useRouter } from "next/router";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import clsx from "clsx";
import SafeImage from "@/components/common/SafeImage";
import { uniqBy } from "lodash-es";
import { combineListLocales } from "@/config/localeConfig";

const CourseType = {
  PURCHASED: "PURCHASED",
  ENROLLED: "ENROLLED",
};

export async function getStaticProps({ locale }) {
  const translation = await serverSideTranslations(
    locale,
    combineListLocales()
  );

  return {
    props: {
      ...translation,
    },
  };
}

function MyCoursePage() {
  const router = useRouter();
  const screenSize = useScreenSize();

  const [activeTab, setActiveTab] = useState(CourseType.PURCHASED);
  const [courseListQuery, setCourseListQuery] = useState({
    page: router.query.page || 1,
  });

  const {
    data: { data: myCourse, totalPage } = {},
    error: courseListError,
    isLoading: courseListIsLoading,
  } = useSWR(["myCourseList", courseListQuery], () =>
    courseService.getMyCourses(courseListQuery)
  );

  const purchasedCourses = myCourse?.purchased_courses;
  const enrolledCourses = myCourse?.enrolled_courses;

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

  const handleChangePage = (page) => {
    const newQuery = {
      ...courseListQuery,
      page,
    };

    router.push({
      pathname: router.pathname,
      query: newQuery,
    });
    setCourseListQuery(newQuery);
  };

  const renderEmptyMessage = () => {
    const message =
      activeTab === CourseType.PURCHASED ? "purchased" : "enrolled";
    return (
      <Message showIcon type="info" header="Informational">
        <p>
          You haven&apos;t {message} any courses before. Visit{" "}
          <Link href="/courses">Search courses page</Link> to choose one.
        </p>
      </Message>
    );
  };

  const renderMyCourseList = () => {
    let courseList = purchasedCourses;

    if (activeTab === CourseType.ENROLLED) {
      courseList = enrolledCourses;
    }

    // TODO: remove this logic after BE api is fixed and return uniq course list
    courseList = uniqBy(courseList, "id");

    if (!courseList?.length > 0) {
      return renderEmptyMessage();
    }

    return (
      <div className="my-course-container">
        <div className="my-course-list">
          {courseList.map((course) => (
            <Panel
              key={course.id}
              shaded
              bordered
              bodyFill
              className="my-4 card-items"
              as={NavLink}
              href={`/courses/${course.id}`}
            >
              <SafeImage
                height="270"
                width="480"
                alt={course.name}
                src={`/images/courses/${course.slug}.jpg`}
                className="my-course-thumbnail"
              />
              <div className="p-2 py-3">{course.name}</div>
            </Panel>
          ))}
        </div>
        {totalPage > 1 && (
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
              activePage={courseListQuery.page}
              onChangePage={handleChangePage}
              boundaryLinks
              ellipsis
              maxButtons={maxPageButtons}
            />
          </Stack>
        )}
      </div>
    );
  };

  return (
    <PageContainer
      className="container my-5 my-courses-container"
      metaData={{ title: "My Courses" }}
    >
      {courseListIsLoading ? (
        <div>
          <Placeholder.Paragraph rows={8} />
          <Loader backdrop content="loading..." vertical />
        </div>
      ) : (
        <div>
          <div className="d-flex justify-content-center mb-4">
            <Button
              className={clsx("purchased-courses-button", {
                active: activeTab === CourseType.PURCHASED,
              })}
              onClick={() => setActiveTab(CourseType.PURCHASED)}
            >
              <span className="fw-500 pe-1">Purchased courses</span>(
              {purchasedCourses.length})
            </Button>
            <Button
              className={clsx("enrolled-courses-button", {
                active: activeTab === CourseType.ENROLLED,
              })}
              onClick={() => setActiveTab(CourseType.ENROLLED)}
            >
              <span className="fw-500 pe-1">Enrolled courses</span> (
              {enrolledCourses.length})
            </Button>
          </div>

          {renderMyCourseList()}
        </div>
      )}
      {/* {myCourse?.length > 0 ? renderMyCourseList() : renderEmptyMessage()} */}
    </PageContainer>
  );
}

export default MyCoursePage;
