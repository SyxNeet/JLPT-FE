import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  examActionStart,
  examActionFailure,
  setQuizData,
  updateSubmitStatus,
  setQuizSection,
  setFullQuizData
} from "./examSlice";
import { quizService } from "@/services";

export const getQuizList = createAsyncThunk(
  "exam/getQuizList",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.getQuizzesListById2(id, options);
      console.log("response", response);
      if (response) {
        console.log("123")
        thunkAPI.dispatch(setQuizData(response[1]));
        console.log("adafd")
        let quizSection = response.map(i => {
          return i.id
        })
        console.log("hâhha", quizSection);
        thunkAPI.dispatch(setQuizSection(quizSection));

        thunkAPI.dispatch(setFullQuizData(response));
        console.log("sadffsad")

       
       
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
