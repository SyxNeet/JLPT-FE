import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  examActionStart,
  examActionFailure,
  setQuizData,
  updateSubmitStatus,
  setQuizSection,
  setFullQuizData,
  setActiveQuizIndex,
  setAttendCourseId,
  setActiveSection,
} from "./examSlice";
import { quizService } from "@/services";

export const getQuizList = createAsyncThunk(
  "exam/getQuizList",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.getQuizzesListById2(id, options);
      if (response) {
  
  

        console.log("fullQuizData", response);
        thunkAPI.dispatch(setFullQuizData(response));
        thunkAPI.dispatch(setQuizData(response[0]));
        thunkAPI.dispatch(setActiveSection(0));
        let quizSection = response.map(i => {
          return {
            id: i.id,
            title: i.title,
            // question_count: i.question_count,
            // duration: i.duration,
            exam: i.exam,
          }
        })

        thunkAPI.dispatch(setQuizSection(quizSection));
        console.log("fullQuizData", response);
       
        

      } else {
        throw new Error("Server error!");
      }
    } catch (error) {
      // Dispatching the failure action with the error as payload
      thunkAPI.dispatch(examActionFailure(error.message));
    }
  }
);

export const getQuizListOne = createAsyncThunk(
  "exam/getQuizListOne",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.getQuizzesListById(id, options);
      if (response) {
        console.log("fullQuizData", response);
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
    


export const attendCourseQuiz = createAsyncThunk(
  "exam/attendCourseQuiz",
  async ({ id, options }, thunkAPI) => {
    try {
      const response = await quizService.attendCourseQuizExam(id, options);
      console.log("response", response);
      if (response) {
  
        thunkAPI.dispatch(setAttendCourseId(response));
      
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

export const getCourseExamAnswerHistory = createAsyncThunk(
  "exam/getCourseExamAnswerHistory",
  async ({ id, options }, thunkAPI) => {
    try {
      console.log("getCourseExamAnswerHistory")
      const response = await quizService.getCourseExamAnswerHistory(id, options);
      console.log(response)
      if (response) {

        console.log("dispatch", response.detail_quizzes[0])
        thunkAPI.dispatch(setQuizData(response.detail_quizzes[0]));
        thunkAPI.dispatch(setFullQuizData(response));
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
  async ({ justQuiz, payload, options }, thunkAPI) => {
    thunkAPI.dispatch(examActionStart());

    try {
      const response = await quizService.submitExam(payload, options);

      if (response && justQuiz) {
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
