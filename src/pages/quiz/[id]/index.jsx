import React, { useMemo } from "react";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import NavLink from "@/components/Navigation/NavLink";
import PageContainer from "@/components/common/PageContainer";
import quizService from "@/services/quizService";
import { formatDateTime } from "@/utils/timeUtils";
import {
  MdLayers,
  MdOutlineAccessTime,
  MdOutlineCheckCircle,
} from "react-icons/md";
import { Button, Col, Message, Placeholder, Row, Table, Tag } from "rsuite";
import useSWR from "swr";
import clsx from "clsx";
import { isAuthenticated } from "@/utils/storageUtils";
import Link from "next/link";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";

const { Column, HeaderCell, Cell } = Table;

const breadcrumbs = [
  {
    name: breadcrumbItems.home,
    url: "/",
    isActive: false,
  },
  {
    name: breadcrumbItems.courses,
    url: "/courses",
    isActive: false,
  },
];

export function QuizIcons({ quiz = {}, itemClassName = "" }) {
  const { t: tQuiz } = useLocale(localeItems.quizDetail);

  const { question_count, passing, time_minute } = quiz;
  const iconsList = [];

  if (question_count) {
    iconsList.push({
      icon: <MdLayers />,
      text: `${question_count} ${tQuiz("questions")}`,
    });
  }

  if (time_minute) {
    iconsList.push({
      icon: <MdOutlineAccessTime />,
      text: `${time_minute} ${tQuiz("minutes")}`,
    });
  }

  if (passing) {
    iconsList.push({
      icon: <MdOutlineCheckCircle />,
      text: `${tQuiz("passing_score")} ${passing}%`,
    });
  }

  return iconsList.length > 0
    ? iconsList.map(({ icon, text }, index) => (
        <span key={index} className={clsx("text-together", itemClassName)}>
          {icon} {text}
        </span>
      ))
    : null;
}

export async function getServerSideProps({
  params,
  req,
  res,
  resolvedUrl,
  locale,
}) {
  const hasToken = isAuthenticated({ req, res });

  if (!hasToken) {
    return {
      redirect: {
        permanent: false,
        destination: `/authen/sign-in?redirectUrl=${resolvedUrl}`,
      },
      props: {},
    };
  }

  const quiz = await quizService.getQuizDetailById(params.id, {
    headers: req.headers,
  });

  if (!quiz) {
    return {
      notFound: true,
    };
  }

  const translation = await serverSideTranslations(
    locale,
    combineListLocales(localeItems.quizDetail)
  );

  return {
    props: {
      quiz,
      ...translation,
    },
  };
}

const SubmissionTimeCell = ({ rowData, dataKey, ...props }) => (
  <Cell {...props}>{formatDateTime(rowData.created_at)}</Cell>
);

const ResultCell = ({ rowData, dataKey, ...props }) => {
  const { t: tQuiz } = useLocale(localeItems.quizDetail);
  return (
    <Cell {...props}>
      <Tag color={rowData.is_pass ? "green" : "red"}>
        {rowData.is_pass ? tQuiz("pass") : tQuiz("failed")}
      </Tag>
    </Cell>
  );
};

const ReviewCell = ({ rowData, dataKey, ...props }) => {
  const { t: tQuiz } = useLocale(localeItems.quizDetail);

  return (
    <Cell {...props}>
      <Button
        as={NavLink}
        href={`/quiz/${rowData.id}/result`}
        appearance="link"
        className="p-0"
      >
        {tQuiz("review")}
      </Button>
    </Cell>
  );
};

function QuizeDetail({ quiz }) {
  const isPurchased = quiz.course_info?.is_purchased || quiz.is_purchased;
  const isFree = quiz.is_free;
  const isAccessable = isPurchased || isFree;

  const { t: tQuiz } = useLocale(localeItems.quizDetail);

  const { data: testHistories, isLoading: isLoadingHistories } = useSWR(
    "getQuizHistories",
    isAccessable ? () => quizService.getQuizHistories(quiz.id) : null
  );

  const breadcrumbItems = useMemo(
    () => [
      ...breadcrumbs,
      {
        url: `/courses/${quiz.course_info.id}`,
        name: quiz.course_info.name,
        isActive: false,
      },
      {
        name: quiz.group_name,
        isActive: true,
      },
    ],
    [quiz]
  );

  const renderCourseStatusMessage = () => {
    const messageHeader = (
      <h6>
        {tQuiz("unlock_quizzes")}{" "}
        <Link href={`/courses/${quiz.course_info.id}`}>
          {quiz.course_info.name}
        </Link>
      </h6>
    );
    return (
      <Row>
        <Col xs={24} md={18} lg={16} xl={14}>
          <Message header={messageHeader} showIcon>
            {tQuiz("purchase_to_access")}{" "}
            <Link href={`/payment?courseId=${quiz.course_info.id}`}>
              {tQuiz("here")}
            </Link>
            .
          </Message>
        </Col>
      </Row>
    );
  };

  const renderTestHistories = () => {
    let historyBody = null;
    // loading
    if (isLoadingHistories) {
      historyBody = <Placeholder.Paragraph />;
    } else if (!testHistories?.length) {
      // No histories
      // TODO: check why does it re-fetchs automatically when the API rejects
      historyBody = (
        <Message showIcon type="info">
          {tQuiz("have_not_taken_tests")}{" "}
          <Link href={`/quiz/${quiz.id}/exam`}>
            {tQuiz("try_the_test_now")}
          </Link>
        </Message>
      );
    } else {
      // table of test histories
      historyBody = (
        <Table data={testHistories} className="text-14">
          <Column flexGrow={20}>
            <HeaderCell>{tQuiz("submission_time")}</HeaderCell>
            <SubmissionTimeCell dataKey="created_at" />
          </Column>

          <Column flexGrow={8}>
            <HeaderCell>{tQuiz("score")}</HeaderCell>
            <Cell dataKey="correct_answer" />
          </Column>

          <Column flexGrow={10} align="center">
            <HeaderCell>{tQuiz("result")}</HeaderCell>
            <ResultCell dataKey="is_pass" />
          </Column>

          <Column flexGrow={10}>
            <HeaderCell>{tQuiz("detail")}</HeaderCell>
            <ReviewCell dataKey="id" />
          </Column>
        </Table>
      );
    }

    return (
      <>
        <h6 className="mb-4">{tQuiz("your_test_histories")}</h6>
        <Row>
          <Col xs={24} md={18} lg={16} xl={14}>
            {historyBody}
          </Col>
        </Row>
      </>
    );
  };

  return (
    <PageContainer
      metaData={{ title: `${quiz.name} - ${quiz.course_info?.name}` }}
    >
      <section className="bg-gradient-10 text-light py-4">
        <div className="container">
          <Breadcrumb
            items={breadcrumbItems}
            itemClassName="breadcrumb-light"
          />
          <Row>
            <Col sm={18} md={16}>
              <h2 className="h3 fw-400">{quiz.name}</h2>
              <QuizIcons quiz={quiz} itemClassName="pe-3" />
            </Col>

            <Col sm={6} md={8} className="pt-3">
              <Button
                appearance="primary"
                as={NavLink}
                href={
                  isAccessable
                    ? `/quiz/${quiz.id}/exam`
                    : `/payment?courseId=${quiz.course_info.id}`
                }
              >
                {isAccessable ? tQuiz("take_the_test") : tQuiz("purchase_now")}
              </Button>
            </Col>
          </Row>
        </div>
      </section>
      <section className="container mt-4">
        {isAccessable ? renderTestHistories() : renderCourseStatusMessage()}
      </section>
    </PageContainer>
  );
}

export default QuizeDetail;
