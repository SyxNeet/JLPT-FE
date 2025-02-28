import { createSlice, createSelector } from "@reduxjs/toolkit";
import { HYDRATE } from "next-redux-wrapper";
import { EXAM_MODE, checkQuizAnswer } from "./examHelper";

const examSlice = createSlice({
  name: "exam",
  initialState: {
    error: null,
    isLoading: false,

    fullQuizData: null,
    attendCourseId: null,
    quizData: null,
    quizSection: [],
    activeQuizIndex: 0,
    isSubmitted: false,
    quizResultId: null,
    examMode: null,
  },

  reducers: {
    examActionStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },

    examActionFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    examActionFinished: (state, action) => {
      state.isLoading = false;
      state.error = null;
    },

    setActiveQuizIndex: (state, action) => {
      const newIndex = action.payload;

      if (newIndex >= 0 && newIndex < state.quizData?.exam?.length) {
        state.activeQuizIndex = newIndex;
      }
    },

    setActiveSection : (state, action) => {
      console.log("action.payload", action.payload);
      console.log("state", state);
      state.activeSection = action.payload;
    },

    setAttendCourseId : (state, action) => {
      state.attendCourseId = action.payload;
    },

    setQuizCheckResult: (state) => {
      state.quizData.exam[state.activeQuizIndex].isCheckedResult = true;
    },

    setQuizData: (state, action) => {
      state.quizData = action.payload;
    },

    setFullQuizData: (state, action) => {
      state.fullQuizData = action.payload;
    },

    setSubmitStatus: (state, action) => {
      state.isSubmitted = action.payload;
    },

    setQuizSection : (state, action) => {
      state.quizSection = action.payload;
    },

    updateExamMode: (state, action) => {
      state.examMode = action.payload;
    },

    updateQuizAnswer: (state, action) => {
      const { index, user_answer } = action.payload;

      state.quizData.exam[index].user_answer = user_answer;
    },


    updateQuizFlag: (state, action) => {
      const { index, isFlagged } = action.payload;
      state.quizData.exam[index].isFlagged = isFlagged;
    },

    updateSubmitStatus: (state, action) => {
      state.isSubmitted = true;
      state.quizResultId = action.payload;
    },
  },

  extraReducers: {
    [HYDRATE]: (state, action) => {
      return {
        ...state,
        ...action.payload.exam,
      };
    },
  },
});

/**
 * SELECTORS
 */

const selectQuizData = (state) => state.exam.quizData;
const selectquizSection = (state) => state.exam.quizSection;
const selectactiveSection = (state) => state.exam.activeSection;
const selectFullQuizData = (state) => state.exam.fullQuizData;

export const selectIsPracticeMode = (state) =>
  state.exam.examMode === EXAM_MODE.PRACTICE;

export const selectQuizInfo = createSelector(selectQuizData, (quizData) => {
  const quizInfo = {
    ...quizData,
  };

  // remove redundant field
  delete quizInfo.exam;

  return quizInfo;
});


export const selectFullQuizInfo = createSelector(selectFullQuizData, (fullQuizData) => {
  return fullQuizData;
});

export const selectQuizList = createSelector(selectQuizData, (quizData) => {
  const quizList = quizData.exam || [];

  return quizList.map((quiz) => {
    return {
      ...quiz,
      isAnswered: quiz.user_answer?.length > 0,
      isCorrect: checkQuizAnswer(quiz),
    };
  });
});

export const selectQuizSection = createSelector(selectquizSection, (quizSection) => {
  if (!quizSection) return null;


  const quizSectionNew = quizSection.map((section) => ({
    ...section,
    exam: section.exam?.map((quiz) => ({
      ...quiz,
      isAnswered: quiz.user_answer?.length > 0,
      isCorrect: checkQuizAnswer(quiz),
    })),
  }));

  // console.log("quizSectionNew: ", quizSectionNew);

  return quizSectionNew;
});

export const selectActiveSection = createSelector(selectactiveSection, (activeSection) => {
  return activeSection;
})

export const selectActiveQuiz = createSelector(
  selectQuizList,
  (state) => state.exam.activeQuizIndex,
  (quizList, index) => {
    return quizList[index];
  }
);

export const selectExamResult = createSelector(selectQuizData, (quizData) => {
  const quizInfo = {
    ...quizData,
  };

  // remove redundant fields
  delete quizInfo.exam;
  delete quizInfo.quiz_info;

  return quizInfo;
});

export const {
  examActionStart,
  examActionFailure,
  examActionFinished,
  setActiveQuizIndex,
  setQuizCheckResult,
  setQuizData,
  setSubmitStatus,
  setQuizSection,
  setQuizFullData,
  updateExamMode,
  updateQuizAnswer,
  setFullQuizData,
  updateQuizFlag,
  setActiveSection,
  setAttendCourseId,
  updateSubmitStatus,
} = examSlice.actions;

export default examSlice.reducer;
