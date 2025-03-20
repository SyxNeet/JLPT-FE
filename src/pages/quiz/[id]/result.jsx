import React, { useMemo , useState} from "react";
import PageContainer from "@/components/common/PageContainer";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import { useRouter } from 'next/router';
import { wrapper } from "@/redux";
import { getExamAnswerHistory } from "@/redux/exam/examThunk";
import { connect } from "react-redux";
import { Message, Tag,Tabs,Tab, Card, Button, Modal, ButtonGroup, ButtonToolbar } from "rsuite";
import {
  selectExamResult,
  selectQuizInfo,
  selectQuizList,
} from "@/redux/exam/examSlice";
import Question from "@/components/quiz/Question";
import { formatToPercentage } from "@/utils/stringUtils";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import CustomModal from "@/components/common/CustomModal";
import { BiHome } from "react-icons/bi";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import { useBodyClass } from "@/hooks/useBodyClass";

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
  const [activeTab, setActiveTab] = useState(0); // Track active tab
  const [showResults, setShowResults] = useState(true); // Control results visibility
  const [showConfirmModal, setShowConfirmModal] = useState(false); // Control retry confirmation modal
  const router = useRouter();
  const courseId = router.query.id;
  const [isRedirecting, setIsRedirecting] = useState(false);
  const quizData = examResult?.quizData;

  // Handle exam retry
  const handleRetryExam = () => {
    setShowConfirmModal(true);
  };

  // Confirm retry and redirect
  // const confirmRetry = () => {
  //   setIsRedirecting(true);
  //   router.push(`/courses/${fullQuiz?.course_info?._id || courseId}/exam`);
  // };

  // Toggle detailed results visibility
  const toggleResultsVisibility = () => {
    setShowResults(!showResults);
  };



  if (isRedirecting) {
    return (
      <PageContainer className="container full-height result-page-container" metaData={{ title: "Redirecting..." }}>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
          <p>Đang chuyển trang...</p>
        </div>
      </PageContainer>
    );
  }

  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md;
  useBodyClass(isMobile ? "background-result" : "");

  const handleReturnHome = () => {
    router.push('/courses');
  }

  return (
    <PageContainer className={`container full-height result-page-container ${isMobile ? "" : "pt-5"}`} metaData={{ title: quizInfo?.name || "Exam Result" }}>
      <div className="pt-3">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      {isMobile ? (
        <div className="button-return-home" onClick={handleReturnHome}>
          <BiHome
            style={{
              width: "40px",
              height: "40px",
              paddingBottom: "10px",
            }}
          />
          <span style={{ fontSize: "24px", fontWeight: "700" }}>
            Về trang chủ
          </span>
        </div>
      ):null}
      {/* kết quả thi - Only show if showResults is true */}
      {showResults && (
        <>
        <div className="d-flex justify-content-center mt-4">

          <Card width={800}>
          <Tabs 
                defaultActiveKey={1} 
                onSelect={(key) => {
                    setActiveTab(key)
                  }
                }
                className="w-100"
                variant="pills"
                fill
                style={{
                  "--tab-count": 1,
                }}
              >
                  <Tab 
                    eventKey={1} 
                    key={1} 
                    title={quizInfo?.name || `Part 0`} 
                    tabClassName="text-center custom-tab"
                    style={{flexBasis: `calc(100% / var(--tab-count))`, fontWeight: 600}}
                  >
                    <div className="shadow-sm rounded-4">
                      {quizList.map(({ id }, index) => (
                        <Question sectionGroup={quizInfo.group} index={index} key={id} showResult />
                      ))}
                    </div>
                  </Tab>
              </Tabs>

   
            
          </Card>
        </div>
        </>
      )}

      {/* Confirmation Modal for Retry */}
      {/* <Modal open={showConfirmModal} onClose={() => setShowConfirmModal(false)} size="xs">
        <Modal.Header>
          <Modal.Title>Xác nhận làm lại</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Bạn có chắc chắn muốn làm lại bài thi này?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setShowConfirmModal(false)} appearance="subtle">
            Hủy
          </Button>
          <Button onClick={confirmRetry} appearance="primary" color="green">
            Xác nhận
          </Button>
        </Modal.Footer>
      </Modal> */}
      {/* <CustomModal
          isShow={showConfirmModal}
          title="Bạn chắc chắn muốn làm lại bài thi"
          content="Nhấn chắc chắn đồng nghĩa với việc kết quả vừa thi của bạn sẽ bị huỷ"
          backdrop="static"
          handleOk={confirmRetry}
          handleCancel={() => setShowConfirmModal(false)}
        >
        </CustomModal> */}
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
