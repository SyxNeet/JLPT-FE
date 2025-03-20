import { useMemo } from "react";
import { useRouter } from "next/router";
import { Tag } from "rsuite";

import { getRawText } from "@/utils/stringUtils";
import NavLink from "../Navigation/NavLink";
import SafeImage from "../common/SafeImage";
import TextTruncated from "../common/TextTruncated";

import TouchIcon from '@rsuite/icons/Touch';
import { authService } from "@/services";

function QuizCardOfCourse({
  _id,
  title,
  description,
  quizzes,
  level,
  type,
  useExamMobile = false // Add this prop with default value false
}) {
  const router = useRouter();

  const rawDescription = getRawText(description);

  const getUserInfo = async () => {
    try {
      return await authService.getUserInfo();
    } catch (error) {
      console.error("Error fetching user info:", error);
      return null;
    }
  };
  
  const navigate = async (path) => {
    const user = await getUserInfo();
    const isPremiumCourse = type === 'premium';
    const isPremiumUser = user?.type === 'premium';
    const isSubscriptionValid = user?.expiredAt === null || new Date(user?.expiredAt) > new Date();
  
    if (isPremiumCourse && (!isPremiumUser || !isSubscriptionValid)) {
      router.push(`/payment`);
    } else {
      router.push(path);
    }
  };
  
  const navigateToDetail = () => {
    navigate(`/courses/${_id}/${useExamMobile ? 'exam-mobile' : 'exam'}`);
  };
  
  const navigateToQuizDetail = (quizId) => {
    navigate(`/quiz/${quizId}/${useExamMobile ? 'exam-mobile' : 'exam'}`);
  };
  

  const renderPrice = ({is_free, price}) => {
    if (is_free) {
      return (
        <Tag className="ms-2 fw-700 text-uppercase" color="blue">
          free
        </Tag>
      );
    }
    
  };
  const totalQuestions = quizzes.reduce((sum, quiz) => sum + (quiz.duration || 0), 0);

  return (
    <div className="d-flex flex-column gap-3 source-card-container-course p-2 main-card">
      <div
        className="quiz-card-container cursor-pointer card-course"
        // onClick={navigateToDetail}
      >
        <div className="d-flex flex-column justify-content-between h-100 " style={{padding: "1rem 0"}}>
          <div className="d-flex flex-column justify-content-center align-items-center">
            <span
              className="h5 fw-500 text-color-inherit text-decoration-none"
              // href={`/courses/${_id}/`}
            >
            <TextTruncated lines={1} className="text-center" >
                <span style={{color: "rgba(0, 0, 0, 1)", fontWeight: "600", fontSize: "26px"}}>{title}</span>
            </TextTruncated>
            </span>
            {/* <div class="d-flex">
              <span class="mx-2" style={{ fontWeight: 'bold'}}>{description}</span>
            </div> */}
            <div class="d-flex">
              <span class="mx-2" style={{color: "rgba(0, 0, 0, 1)", fontWeight: "400", fontSize: "24px"}}>文字．語彙ー読解ー聴解</span>
            </div>
          </div>
          <div class="d-flex justify-content-between mt-2 flex-column gap-2" style={{ color: 'gray'}}>
            <div class="d-flex justify-content-center">
              <span className="mx-2" style={{color: "rgba(0, 0, 0, 1)", fontWeight: "400", fontSize: "24px"}}>Thời gian: {totalQuestions} phút</span>
            </div>
          </div>
          <div class="d-flex justify-content-center pt-1">
            <Tag className="" style={{ background: type === 'free' ? '#10B981' : 'linear-gradient(-45deg, #e81cff 0%, #40c9ff 100% )', color: 'white', borderRadius: "20px", padding: "0 10px 0 10px" }}>
              {type}
            </Tag>
          </div>
        </div>
      </div>
      {/*3 cái quiz hình tròn */}
      <div className="d-flex justify-content-between quiz-card">
          <div
            className="quiz-card-container cursor-pointer d-flex justify-content-center align-items-center rounded-circle"
            style={{ width: "90px", height: "90px" }}
            onClick={navigateToDetail}
          >
            <TextTruncated lines={1} className="text-center small" >
              <span style={{color: "#00B14F", fontWeight: "700", fontSize: "36px"}}>Full</span> 
            </TextTruncated>
          </div>
      {Array.isArray(quizzes) && quizzes.length > 0 ? (
          quizzes.slice(0, 3).map((quiz) => (
            <div
              key={quiz._id}
              className="quiz-card-container cursor-pointer d-flex justify-content-center align-items-center rounded-circle"
              style={{ width: "90px", height: "90px" }}
              onClick={() => navigateToQuizDetail(quiz._id)}
            >
              <span lines={2} className="text-center" style={{color: "#00B14F", fontWeight: "700", fontSize: "27px"}}>
                {quiz.title}
              </span>
            </div>
          ))
        ) : (
          <p className="text-muted">Không có bài quiz nào</p>
        )}
      </div>
    </div>
    
  );
}

export default QuizCardOfCourse;
