import React, { useMemo, useState, useEffect } from "react";
import PageContainer from "@/components/common/PageContainer";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import { wrapper } from "@/redux";
import { getCourseExamAnswerHistory } from "@/redux/exam/examThunk";
import { EXAM_MODE, checkQuizAnswer } from "@/redux/exam/examHelper";
import { connect } from "react-redux";
import {
  selectExamResult,
  selectFullQuizInfo,
  selectQuizInfo,
  selectQuizList,
  setQuizData,
} from "@/redux/exam/examSlice";
import Question from "@/components/quiz/Question";
import { Message, Tag, Button, Modal, ButtonGroup, ButtonToolbar, Table } from "rsuite";
import { formatToPercentage } from "@/utils/stringUtils";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import { Tabs, Tab, Card, Loader } from "rsuite";
import Image from "next/image";
import { useRouter } from 'next/router';
import CustomModal from "@/components/common/CustomModal";
import quizService from "@/services/quizService";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import { useBodyClass } from "@/hooks/useBodyClass";
import { BiHome } from "react-icons/bi";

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
        getCourseExamAnswerHistory({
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



function ExamResult({ quizInfo, quizList, examResult, fullQuiz }) {
  const { t: tResult } = useLocale(localeItems.quizResult);
  const [activeTab, setActiveTab] = useState(0); // Track active tab
  const [showResults, setShowResults] = useState(true); // Control results visibility
  const [showAnalysis, setShowAnalysis] = useState(false); // Control analysis visibility
  const [showConfirmModal, setShowConfirmModal] = useState(false); // Control retry confirmation modal
  const [analysisData, setAnalysisData] = useState(null); // Store analysis data
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false); // Loading state for analysis
  const router = useRouter();
  const courseId = router.query.id;
  const [isRedirecting, setIsRedirecting] = useState(false);
  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md;

  useBodyClass(isMobile ? "background-result" : "");
  
  const quizData = useMemo(() => {
    return fullQuiz?.detail_quizzes?.[activeTab]?.exam || [];
  }, [activeTab, fullQuiz]);

  // Fetch analysis data
  const fetchAnalysisData = async () => {
    try {
      setIsLoadingAnalysis(true);
      const data = await quizService.getCourseExamAnswerAnalyze(
        fullQuiz?.id || courseId
      );
      setAnalysisData(data);
      setIsLoadingAnalysis(false);
    } catch (error) {
      console.error("Error fetching analysis data:", error);
      setIsLoadingAnalysis(false);
    }
  };

  // Handle exam retry
  const handleRetryExam = () => {
    setShowConfirmModal(true);
  };

  // Confirm retry and redirect - Fix the redirect issue and add mobile support
  const confirmRetry = () => {
    setIsRedirecting(true);
    
    // Use different paths for mobile vs desktop
    const baseUrl = `/courses/${fullQuiz?.course_info?._id || courseId}/exam`;
    const redirectURL = isMobile ? `${baseUrl}-mobile` : baseUrl;
    
    console.log(`Redirecting to ${isMobile ? 'mobile' : 'desktop'} exam:`, redirectURL);
    
    // Use a timeout to ensure the state change has time to propagate
    setTimeout(() => {
      window.location.href = redirectURL;
    }, 100);
  };

  // Toggle detailed results visibility
  const toggleResultsVisibility = () => {
    setShowResults(!showResults);
  };

  // Toggle analysis view
  const toggleAnalysisView = () => {
    if (!showAnalysis && !analysisData) {
      fetchAnalysisData();
    }
    setShowAnalysis(!showAnalysis);
    // Hide results when showing analysis and vice versa
    if (!showAnalysis) {
      setShowResults(false);
    }
  };

  // Updated Analysis Table Component with better borders
  const KnowledgeAnalysisTable = ({ data }) => {
    if (!data) return null;
    
    // Prepare data for display with rowspans
    const tableData = [];
    let totalRows = 0;
    
    // Process the data to create flat structure with rowspan information
    data.forEach(section => {
      console.log("section", section);
      if (section.analyzeReport && section.analyzeReport.length > 0) {
        const rowspan = section.analyzeReport.length;
        
        section.analyzeReport.forEach((report, idx) => {
          tableData.push({
            ...report,
            totalTime: Math.floor(section.totalTime/60),
            duration: section.quiz.duration,
            totalQuestion: section.quiz.questionCount,
            quizTitle: section.quiz.title,
            isFirstInSection: idx === 0,
            rowspan: idx === 0 ? rowspan : 0, // Only first row gets rowspan
          });
        });
        
        totalRows += rowspan;
      } else {
        // Even if no reports, add the section
        tableData.push({
          quizTitle: section.quiz.title,
          isFirstInSection: true,
          rowspan: 1,
          group: "-",
          totalTime: 0,
          duration: 0,
          score: 0,
          totalCorrectAnswer: 0,
          totalSkipAnswer: 0,
          totalQuestion: section.quiz.questionCount,
        });
        
        totalRows += 1;
      }
    });
    
    return (
      <div className="d-flex justify-content-center mt-4">
        <Card width={800}>   
          <table className="table analysis-table">
            <thead>
              <tr>
                <th style={{ width: '10%' }}>Phần thi</th>
                <th style={{ width: '30%' }}>Mondai</th>
                <th style={{ width: '10%' }}>Điểm số</th>
                <th style={{ width: '10%' }}>Số câu đúng</th>
                <th style={{ width: '10%' }}>Số câu bỏ</th>
                <th style={{ width: '10%' }}>Tổng thời gian(phút)</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, idx) => (
                <tr key={`row-${idx}`}>
                  {/* Only show quiz title for the first row in each section */}
                  {row.isFirstInSection && (
                    <td rowSpan={row.rowspan} className="align-middle section-cell">
                      <strong>{row.quizTitle}</strong>
                    </td>
                  )}
                  <td>{row.group}</td>
                  <td className="text-center">{row.score}</td>
                  <td className="text-center">{row.totalCorrectAnswer}/{row.totalQuestion}</td>
                  <td className="text-center">{row.totalSkipAnswer}</td>
                  {row.isFirstInSection && (
                  <td rowSpan={row.rowspan} className="align-middle section-cell">
                    {row.totalTime}/{row.duration}
                  </td>)}
                </tr>
              ))}
              
              {/* If there's no data, show a message */}
              {tableData.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-3">
                    Không có dữ liệu phân tích
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {/* Enhanced CSS for table borders */}
          <style jsx global>{`
            .analysis-table {
              width: 100%;
              border-collapse: collapse;
              border: 2px solid #ddd;
            }
            .analysis-table th, 
            .analysis-table td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: center;
            }
            .analysis-table th {
              background-color: #f2f2f2;
              font-weight: bold;
              text-align: center;
              border-bottom: 2px solid #ddd;
            }
            .analysis-table tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .analysis-table tr:hover {
              background-color: #f5f5f5;
            }
            .align-middle {
              vertical-align: middle;
            }
            .section-cell {
              background-color: #e9f7f0;
              border-right: 2px solid #ddd;
            }
            .text-center {
              text-align: center;
            }
          `}</style>
        </Card>
      </div>
    );
  };

  const ExamResultCard = ({ fullQuiz}) => {
    // Use actual data from fullQuiz instead of mock data
    let date = fullQuiz?.createdAt ? new Date(fullQuiz.createdAt).toLocaleDateString('vi-VN') : "20/10/2021";
    
    // Calculate total score
    const totalScore = fullQuiz?.detail_quizzes?.reduce((sum, quiz) => sum + (quiz.score || 0), 0) || 0;
    const totalPossibleScore = fullQuiz?.detail_quizzes?.reduce((sum, quiz) => {
      return sum + (quiz.quiz_info?.total_score || 0);
    }, 0)

    const handleReturnHome = () => {
      router.push('/courses');
    }

    return (
      <>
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
        ) : null}
        <div
          className={`d-flex justify-content-center align-items-center flex-column ${isMobile ? "" : "pt-5"}`}
        >
          {isMobile ? (
            <>
              <span
                style={{ fontSize: "36px", fontWeight: "700", color: "#fff" }}
              >
                Chúc mừng!
              </span>
              <span
                style={{ fontSize: "24px", fontWeight: "700", color: "#fff" }}
              >
                Bạn đã hoàn thành bài thi
              </span>
            </>
          ) : null}
          <div className="container-result">
            {/* Absolutely positioned image */}
            <div
              style={{
                position: "absolute",
                top: `${isMobile ? "30px" : 0}`,
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 10,
              }}
            >
              <Image
                src="/images/result/congratulation.png"
                width={isMobile ? 250 : 300}
                height={isMobile ? 87 : 120}
                alt="congratulation"
              />
            </div>

            <Card className="w-2/5 p-4 bg-white card-result">
              {/* Header - removed the image from here */}
              <div
                className="text-center"
                style={isMobile ? { marginTop: "55px" } : { marginTop: "30px" }}
              >
                {" "}
                {/* Added marginTop for spacing */}
                <span className="text-level-result">
                  Trình độ {fullQuiz?.course_info?.level}
                </span>
              </div>

              {/* Candidate Info - updated to ensure single row with flex */}
              <div className="mx-4 px-6 mt-3 container-info-result">
                <div className="text-gray-700">
                  <span className="font-semibold">Họ và tên:</span>{" "}
                  <b>{fullQuiz.user_info.name}</b>
                </div>
                <div className="text-gray-700">
                  <span className="font-semibold">Ngày tham gia:</span>{" "}
                  <b>{fullQuiz.created_at}</b>
                </div>
              </div>

              {/* Congratulations Message */}
              <div className="my-4 italic text-title-result">
                "Chúc mừng bạn đã vượt qua kỳ thi! Đây là thành quả xứng đáng
                cho những nỗ lực của bạn, nhưng hãy tiếp tục rèn luyện để đạt
                được những điều cao hơn."
              </div>

              {/* Dynamic Score Table based on fullQuiz.detail_quizzes */}
              <div className="mt-6 d-flex justify-content-center">
                <table
                  className=" border-collapse border border-black"
                  style={{ width: "100%" }}
                >
                  <thead>
                    <tr>
                      <th
                        colSpan={fullQuiz?.detail_quizzes?.length + 1 || 1}
                        className="text-center bg-green-200 border border-black p-2"
                      >
                        Điểm thành phần
                      </th>
                    </tr>
                    <tr className="bg-green-100">
                      {fullQuiz?.detail_quizzes?.map((quizSection, index) => (
                        <th
                          key={index}
                          className="border border-black p-2 text-center"
                        >
                          {quizSection.quiz_info.name || `Phần ${index + 1}`}
                        </th>
                      ))}
                      <th className="border border-black p-2 text-center">
                        Tổng điểm
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center">
                      {fullQuiz?.detail_quizzes?.map((quizSection, index) => {
                        {
                          /* console.log("adslfh"); */
                        }
                        {
                          /* console.log("quizSection", quizSection); */
                        }
                        const sectionScore = quizSection.score || 0;
                        const maxScore =
                          quizSection?.quiz_info?.total_score || 0;
                        return (
                          <td key={index} className="border border-black p-2">
                            {sectionScore}/{maxScore}
                          </td>
                        );
                      })}
                      <td className="border border-black p-2">
                        {totalScore}/{totalPossibleScore}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Motivation Message */}
              <div
                className="mt-4 text-justify italic fw-600"
                style={isMobile ? { fontSize: "16px" } : { fontSize: "18px" }}
              >
                Tương đương cấp độ: {fullQuiz.result}
              </div>
              <div
                className="text-justify italic fw-300"
                style={isMobile ? { fontSize: "16px" } : { fontSize: "18px" }}
              >
                <i>Khung Tham Chiếu Ngôn Ngữ Châu Âu (CEFR)</i>
              </div>

              {/* Footer */}
              <div className="mt-4 d-flex justify-content-end text-balck font-semibold">
                <a
                  href="https://khodethiJLPT.com"
                  className="text-black hover:underline"
                >
                  <b>khodethiJLPT.com</b>
                </a>
              </div>
            </Card>
          </div>
        </div>
      </>
    );
  };

  return (
    <PageContainer className="container full-height result-page-container" metaData={{ title: quizInfo?.name || "Exam Result" }}>
      {isRedirecting ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
          <Loader content="Đang chuyển trang..." size="lg" />
        </div>
      ) : (
        <>
          <div className="pt-3">
            <Breadcrumb items={breadcrumbItems} />
          </div>

          {/* thông báo chúc mừng */}
          <ExamResultCard fullQuiz={fullQuiz}/>

          {/* Action buttons below the result card */}
          <div className="d-flex justify-content-center mt-4 pb-3">
            <ButtonToolbar>
              <div justified className="d-flex gap-3">
                <Button 
                  appearance="primary" 
                  onClick={handleRetryExam}
                  className="button-exam-1"
                >
                  <span>Làm lại</span>
                </Button>
                <Button 
                  appearance="primary" 
                  onClick={toggleAnalysisView}
                  className="button-exam-2"
                >
                  <span>{showAnalysis ? "Ẩn phân tích" : "Phân tích"}</span>
                </Button>
                <Button 
                  appearance="primary" 
                  onClick={toggleResultsVisibility}
                  className="button-exam-3"
                  disabled={showAnalysis} // Disable when showing analysis
                >
                  <span>{showResults ? "Ẩn đáp án" : "Đáp án"}</span>
                </Button>
              </div>
            </ButtonToolbar>
          </div>

          {/* Knowledge Analysis Section */}
          {showAnalysis && (
            isLoadingAnalysis ? (
              <div className="d-flex justify-content-center mt-4" style={isMobile ? {boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;", border: "none"} : {}}>
                <Card width={800} >
                  <div className="text-center p-5">
                    <Loader size="md" content="Đang tải dữ liệu phân tích..." vertical />
                  </div>
                </Card>
              </div>
            ) : (
              <KnowledgeAnalysisTable data={analysisData} />
            )
          )}

          {/* kết quả thi - Only show if showResults is true */}
          {showResults && (
            <div className="d-flex justify-content-center mt-4">
              <Card width={800}>
                {fullQuiz?.detail_quizzes?.length > 0 && (
                  <Tabs 
                    defaultActiveKey={0} 
                    onSelect={(key) => {
                        setActiveTab(key)
                      }
                    }
                    className="w-100"
                    variant="pills"
                    fill
                    style={{
                      "--tab-count": fullQuiz.detail_quizzes.length,
                    }}
                  >
                    {fullQuiz.detail_quizzes.map((list, index) => (
                      <Tab 
                        eventKey={index} 
                        key={index} 
                        title={list?.quiz_info?.name || `Part ${index + 1}`} 
                        tabClassName="text-center custom-tab"
                        style={{flexBasis: `calc(100% / var(--tab-count))`, fontWeight: 600}}
                      >
                        <div className="shadow-sm rounded-4 p-4 bg-white">
                          {list.exam?.map((q, idx) => (
                            <Question index={idx} key={`${q.id || idx}`} quiz={q} showResult />
                          ))}
                        </div>
                      </Tab>
                    ))}
                  </Tabs>
                )}
              </Card>
            </div>
          )}

          {/* Confirmation Modal for Retry */}
          <CustomModal
            isShow={showConfirmModal}
            title="Bạn chắc chắn muốn làm lại bài thi"
            content="Nhấn chắc chắn đồng nghĩa với việc kết quả vừa thi của bạn sẽ bị huỷ"
            backdrop="static"
            handleOk={confirmRetry}
            handleCancel={() => setShowConfirmModal(false)}
          />
        </>
      )}
    </PageContainer>
  );
}


const mapStateToProps = (state) => {
  const quizInfo = selectQuizInfo(state)?.quiz_info;
  const quizList = selectQuizList(state);
  const examResult = selectExamResult(state);
  const fullQuizData = selectFullQuizInfo(state);

  console.log("fullQuizData", fullQuizData);
  
  // Create a deep copy with modifications instead of mutating the original
  const processedFullQuizData = {
    ...fullQuizData,
    detail_quizzes: fullQuizData?.detail_quizzes?.map((quiz) => {
      return {
        ...quiz,
        exam: quiz.exam?.map((q) => {
          return {
            ...q,
            isAnswered: quiz.user_answer?.length > 0,
            isCorrect: checkQuizAnswer(q, quiz.user_answer)
          }
        }) || []
      };
    }) || []
  };
  
  return {
    quizInfo,
    quizList,
    examResult,
    fullQuiz: processedFullQuizData,
  };
};

export default connect(mapStateToProps)(ExamResult);
