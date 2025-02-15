import React, { useMemo } from "react";
import PageContainer from "@/components/common/PageContainer";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import { wrapper } from "@/redux";
import { getExamAnswerHistory } from "@/redux/exam/examThunk";
import { connect } from "react-redux";
import {
  selectExamResult,
  selectQuizInfo,
  selectQuizList,
} from "@/redux/exam/examSlice";
import Question from "@/components/quiz/Question";
import { Message, Tag } from "rsuite";
import { formatToPercentage } from "@/utils/stringUtils";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";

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

export const getServerSideProps = wrapper.getServerSideProps(
  (store) =>
    async ({ params, req, locale }) => {
      await store.dispatch(
        getExamAnswerHistory({
          id: params.id,
          options: {
            headers: req.headers,
          },
        })
      );

      const quizData = store.getState()?.exam?.quizData;

      // return 404 page if quizData
      if (!quizData) {
        return {
          notFound: true,
        };
      }

      const translation = await serverSideTranslations(
        locale,
        combineListLocales(localeItems.quizResult, localeItems.quizQuestion)
      );

      return {
        props: {
          ...translation,
        },
      };
    }
);

function ExamResult({ quizInfo, quizList, examResult }) {
  const { t: tResult } = useLocale(localeItems.quizResult);

  const breadcrumbItems = useMemo(() => {
    if (quizInfo?.id) {
      return [
        ...breadcrumbs,
        {
          url: `/courses/${quizInfo.course_info.id}`,
          name: quizInfo.course_info.name,
          isActive: false,
        },
        {
          url: `/quiz/${quizInfo.id}`,
          name: quizInfo.group_name,
          isActive: false,
        },
        {
          name: quizInfo.name,
          isActive: true,
        },
      ];
    }

    return [];
  }, [quizInfo]);

  const { passing: passingRate = 0 } = quizInfo;

  const {
    correct_answer: correctAnswer = 0,
    is_pass: isPass = false,
    question_count: questionCount = 0,
  } = examResult;

  return (
    <PageContainer
      className="container full-height"
      metaData={{ title: quizInfo.name }}
    >
      <div className="pt-3">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      <div className="my-4">
        <Message type={isPass ? "success" : "error"}>
          <div className="h6">
            {tResult("your_test_result")}
            {": "}
            {isPass ? (
              <Tag color="green">{tResult("passed")}</Tag>
            ) : (
              <Tag color="red">{tResult("failed")}</Tag>
            )}
          </div>

          <p>
            <span className="fw-500">{tResult("score")}:</span> {correctAnswer}/
            {questionCount} (
            {formatToPercentage((correctAnswer / questionCount) * 100)})
          </p>
          <p>
            <span className="fw-500">{tResult("passing_rate")}:</span>{" "}
            {formatToPercentage(passingRate)}
          </p>
        </Message>
      </div>
      <div className="mb-5">
        <div className="shadow-sm rounded-4">
          {quizList.map(({ id }, index) => (
            <Question index={index} key={id} showResult />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}

const mapStateToProps = (state) => {
  const quizInfo = selectQuizInfo(state)?.quiz_info;
  const quizList = selectQuizList(state);
  const examResult = selectExamResult(state);

  return {
    quizInfo,
    quizList,
    examResult,
  };
};

export default connect(mapStateToProps)(ExamResult);
