import api from "./api";
import querystring from "querystring";

// Recursive function to convert categories and sub-categories
function convertCategory(category) {
  const { id, name, sub_categories } = category;

  const convertedCategory = {
    value: id,
    label: name,
    children: null,
    // children:
    //   sub_categories?.length > 0 ? sub_categories.map(convertCategory) : null, // Recursively convert sub-categories
  };

  return convertedCategory;
}

// Function to convert original categories into the desired structure
export function convertCategories(categories) {
  if (categories instanceof Array) {
    return categories
      .map(convertCategory)
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  return [];
}

export function transformCourseDetail(course) {
  if (!course?.id) {
    return null;
  }

  const additionalFields = {};

  const freeTestItem = [...course.quiz_info].find((item) =>
    item.group_name.includes("Free Test")
  );

  if (freeTestItem?.quizzes?.length) {
    additionalFields.firstFreeTest = freeTestItem.quizzes[0];
    additionalFields.hasFreeTest = true;
  }

  return { ...course, ...additionalFields };
}

const courseService = {
  getGroupCategories: async () => {
    try {
      const response = await api.get("/api/exam/group-categories");

      if (response.success) {
        return convertCategories(response.data);
      }
    } catch (error) {
      console.log("Can not get categories ", error.message);
    }

    return [];
  },

  searchCourses: async (query = {}) => {
    try {
      const queryData = { ...query };
      // remove category_ids if it's empty
      if (!queryData.category_ids || queryData?.category_ids?.length === 0) {
        delete queryData.category_ids;
      }
      const serializedQuery = querystring.stringify(queryData);
      const response = await api.get(`/api/exam/courses?${serializedQuery}`);

      if (response.success) {
        return {
          data: response.data,
          totalPage: response.total_page,
          page: response.page,
        };
      }
    } catch (error) {
      console.log("Can not get categories ", error.message);
    }
    return { data: [], totalPage: 0 };
  },

  getCourseById: async (id) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(`/api/exam/courses/${id}`);

      if (response.success && response.data?.id) {
        return transformCourseDetail(response.data);
      }
    } catch (error) {
      console.log("Can not get course detail ", error.message);
    }

    return null;
  },

  getCourseBySlug: async (slug) => {
    if (!slug) {
      return null;
    }

    try {
      const response = await api.get(`/api/exam/courses/slugs/${slug}`);

      if (response.success && response.data?.id) {
        return transformCourseDetail(response.data);
      }
    } catch (error) {
      console.log("Can not get course detail ", error.message);
    }

    return null;
  },

  getCoursePurchaseStatus: async (courseSlug, options) => {
    try {
      const response = await api.get(
        `/api/exam/courses/slugs/${courseSlug}/purchased-status`,
        options
      );

      if (response.success) {
        return response.data?.is_purchased;
      }
    } catch (error) {
      console.log("Can not get course status ", error.message);
    }

    return false;
  },

  getMyCourses: async (query = {}) => {
    try {
      const serializedQuery = querystring.stringify(query);
      // TODO: improve this API with pagination feature
      const response = await api.get(`/api/exam/my-courses?${serializedQuery}`);

      if (response.success) {
        return {
          data: response.data,
          totalPage: response.total_page,
          page: response.page,
        };
      }
    } catch (error) {
      console.log("Can not get categories ", error.message);
    }
    return { data: [], totalPage: 0 };
  },

  getTrendingCourses: async () => {
    try {
      const response = await api.get(`/api/exam/courses/trending-course`);

      if (response.success && response.data?.data?.length) {
        return response.data;
      }

    } catch (error) {
      console.log("Can not get trending courses ", error.message);
    }

    return {
      trendingCourses: []
    };
  },

  getCoursesByUserLevel: async () => {
    try {
      const response = await api.get(`/api/exam/courses/level-course`);

      if (response.success && response.data?.data?.length) {
        return response.data;
      }

    } catch (error) {
      console.log("Can not get courses by user level ", error.message);
    }

    return {
      data: [],
    };
  },

  getStudentProgressReport: async (params = {}) => {
    try {
      // Convert params object to query string
      const queryParams = new URLSearchParams();
      
      // Add level parameter if provided
      if (params.level) {
        queryParams.append('level', params.level);
      }
      
      // Use query params in the URL
      const queryString = queryParams.toString();
      const url = queryString ? `/api/course/report?${queryString}` : '/api/course/report';
      
      const response = await api.get(url);
      console.log("response", response)
      if (response && response.data) {
        // Process the data to ensure we have consistent structure for table and chart
        const processedData = response.data.map(course => {
          return {
            id: course.id,
            courseId: course.course_id,
            courseTitle: course.course_title,
            examDate: new Date(course.created_at).toLocaleDateString('vi-VN'),
            totalScore: course.total_score,
            // ----
            vocabScore: course.vocab_score,
            grammarScore:  course.grammar_score,
            listeningScore: course.listening_score,

            // Add correct rate data
            vocabRate: course.vocab_rate,
            grammarRate: course.grammar_rate,
            listeningRate: course.listening_rate,
            // Add time spent data (in minutes)
            vocabTime: course.vocab_time,
            grammarTime: course.grammar_time,
            listeningTime: course.listening_time,
            
            vocabGrammarTime: course.vocab_grammar_time,
            vocabGrammarRate: course.vocab_grammar_rate,
            vocabGrammarScore: course.vocab_grammar_score,
            createdAt: course.created_at,
          };
        });
        
        return processedData;
      }
      return [];
    } catch (error) {
      console.log("Cannot get student progress report", error.message);
      return [];
    }
  },
  
  getCommentList: async (id) => {
    if (!id) {
      return null;
    }

    try {
      const response = await api.get(`/api/course/${id}/comments`);

      if (response.success) {
        const commentsData = response.data;
        console.log("commentsData", commentsData)
        
        return commentsData;
      }
    } catch (error) {
      console.log("Can not get list comment ", error.message);
    }

    return null;
  },
  
  // Add new function to delete exam history
  deleteExamHistory: async (id) => {
    if (!id) {
      return { success: false, message: "Invalid exam history ID" };
    }

    try {
      const response = await api.delete(`/api/exam/course-answer-histories/${id}`);
      
      // Return the response directly to handle in the component
      return {
        success: response.success || response.status === 200,
        message: response.message || "Exam history deleted successfully"
      };
    } catch (error) {
      console.error("Cannot delete exam history:", error.message);
      return { 
        success: false, 
        message: error.response?.data?.message || "Failed to delete exam history" 
      };
    }
  }
};

export default courseService;
