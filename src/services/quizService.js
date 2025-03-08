import api from "./api";

function formatExamBeforeSubmit(quiz) {
  const {
    id,
    score = 0,
    total_time = 0,
    question_count,
    correct_answer = 0,
    is_pass = false,
    exam,
    attend_course_id
  } = quiz;

  const answer_detail = exam.map(({ id, user_answer }) => ({
    quiz_question_id: id,
    user_answer,
  }));

  return {
    quiz_id: id,
    score,
    total_time,
    question_count,
    correct_answer,
    is_pass,
    answer_detail,
    attend_course_id
  };
}

function formatQuizList(quizList) {
  return quizList.map((quiz) => {
    return {
      ...quiz,
      // add id (index) for each answer in list_answer
      list_answer: quiz.list_answer.map((answer, index) => ({
        ...answer,
        id: `${index}`,
      })),
    };
  });
}

const quizService = {
  searchQuiz: async (query, options) => {
    try {
      const response = await api.get("/api/exam/courses/search", {
        params: query,
        ...options,
      });

      if (response.success && response.data?.data?.length) {
        return response.data;
      }
    } catch (error) {
      console.log("Can not get quiz list ", error.message);
    }

    return {};
  },
  getQuizDetailById: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(`/api/exam/quizzes/${id}`, options);
      console.log("response", response);
      if (response.success && response.data?.id) {
        return response.data;
      }
    } catch (error) {
      console.log("Can not get quiz detail ", error.message);
    }

    return null;
  },

  getQuizzesListById: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(
        `/api/exam/quizzes/${id}/full-exam`,
        options
      );

      if (response.success && response.data?.id) {
        const quizData = response.data;
        quizData.exam = formatQuizList(quizData.exam);

        return quizData;
      }
    } catch (error) {
      console.log("Can not get quiz detail ", error.message);
    }

    return null;
  },

  getQuizzesListById2: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(
        `/api/exam/courses/${id}/full-exam`,
        options
      );

      if (response.success) {
        let courseData = response.data;
        courseData= courseData.map((i) => {
          i.exam = formatQuizList(i.exam);
          return i
        })
      

        return courseData;
      }
    } catch (error) {
      console.log("Can not get quiz detail ", error.message);
    }

    return null;
  },

  attendCourseQuizExam: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.post(
        `/api/exam/courses/${id}/attend-exam`,
        options
      );

      if (response.success) {
        return response.data.id
      }
    } catch (error) {
      console.log("Can not get quiz detail ", error.message);
    }

    return null;
  },

  getQuizHistories: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(
        `/api/exam/quizzes/${id}//my-answer-histories`,
        options
      );

      if (response.success && response.data?.length) {
        return response.data;
      }
    } catch (error) {
      console.log("Can not get quiz histories ", error.message);
    }

    return [];
  },

  getExamAnswerHistory: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(
        `/api/exam/quiz-answer-histories/${id}`,
        options
      );

      if (response.success && response.data?.id) {
        const quizData = response.data;
        quizData.exam = formatQuizList(quizData.answer_detail);

        delete quizData.answer_detail;

        return quizData;
      }
    } catch (error) {
      console.log("Can not get exam quiz answer history ", error.message);
    }

    return {};
  },

  getCourseExamAnswerHistory: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(
        `/api/exam/course-answer-histories/${id}`,
        options
      );

      if (response.success && response.data?.id) {
        let quizData = response.data;

        if (quizData.detail_quizzes) {
          quizData.detail_quizzes = quizData.detail_quizzes.map((quiz) => {
            quiz.exam = formatQuizList(quiz.answer_detail);
            return quiz;
          });
        }
        console.log("call api")
        for (let i of quizData.detail_quizzes) {
          console.log("-------")
          console.log(i.exam)
        }
        return quizData;
      }
    } catch (error) {
      console.log("Can not get exam course answer history ", error.message);
    }

    return {};
  },

  getCourseExamAnswerAnalyze: async (id, options) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(
        `/api/exam/course-answer-histories/${id}/analyze`,
        options
      );

      if (response.success && response.data) {
        return response.data;
      }
    } catch (error) {
      console.log("Can not get exam course answer history ", error.message);
    }

    return {};
  },

  submitExam: async (quiz) => {
    if (!quiz?.id) {
      return false;
    }

    try {
      const convertedData = formatExamBeforeSubmit(quiz);
      const response = await api.post(
        `/api/exam/quizzes/submit`,
        convertedData
      );

      if (response.success && response.data?.id) {
        return response.data.id;
      }
    } catch (error) {
      console.log("Can not submit exam ", error.message);
    }

    return false;
  },

  getAvailableYears: async (level) => {
    try {
      const response = await api.get(`/api/exam/available-years`, {
        params: { level },
      });

      if (response.success && response.data?.years) {
        return response.data.years;
      }
    } catch (error) {
      console.log("Can not get available years ", error.message);
    }

    return [];
  },
};

export default quizService;
