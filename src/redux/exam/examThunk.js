import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  examActionStart,
  examActionFailure,
  setQuizData,
  updateSubmitStatus,
  setQuizSection,
} from "./examSlice";
import { quizService } from "@/services";

export const getQuizList = createAsyncThunk(
  "exam/getQuizList",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.getQuizzesListById2(id, options);
      if (response) {
        thunkAPI.dispatch(setQuizData(response[0]));

        let quizSection = response.map(i => {
          return {
            id: i.id,
            title: i.title,
            question_count: i.question_count,
            duration: i.duration,
            exam: i.exam,
          }
        })

        // console.log("response", quizSection);

        thunkAPI.dispatch(setQuizSection(quizSection));
       
      } else {
        throw new Error("Server error!");
      }
    } catch (error) {
      // Dispatching the failure action with the error as payload
      thunkAPI.dispatch(examActionFailure(error.message));
    }
  }
);

export const getQuizList2 = createAsyncThunk(
  "exam/getQuizList2",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.getQuizzesListById(id, options);

      if (response) {
        thunkAPI.dispatch(setQuizData(response));
      } else {
        throw new Error("Server error!");
      }
    } catch (error) {
      // Dispatching the failure action with the error as payload
      thunkAPI.dispatch(examActionFailure(error.message));
    }
  }
);
export const getExamAnswerHistory = createAsyncThunk(
  "exam/getExamAnswerHistory",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.getExamAnswerHistory(id, options);

      if (response) {
        thunkAPI.dispatch(setQuizData(response));
      } else {
        throw new Error("Server error!");
      }
    } catch (error) {
      // Dispatching the failure action with the error as payload
      thunkAPI.dispatch(examActionFailure(error.message));
    }
  }
);

export const submitExam = createAsyncThunk(
  "exam/submitExam",
  async ({ payload, options }, thunkAPI) => {
    thunkAPI.dispatch(examActionStart());

    try {
      const response = await quizService.submitExam(payload, options);

      if (response) {
        thunkAPI.dispatch(updateSubmitStatus(response));
      } else {
        throw new Error("Server error!");
      }
    } catch (error) {
      // Dispatching the failure action with the error as payload
      thunkAPI.dispatch(examActionFailure(error.message));
    }
  }
);
