import api from "./api";

const noteService = {
  getNotes: async (page = 1, limit = 10) => {
    try {
      const response = await api.get(`/api/notes`, {
        params: { page, limit }
      });
      
      if (response.success) {
        return response;
      }
    } catch (error) {
      console.log("Cannot get notes:", error.message);
    }
    return {
      success: false,
      data: [],
      pagination: {
        total: 0,
        page: page,
        limit: limit,
        pages: 0
      }
    };
  },
  
  createNote: async (note) => {
    try {
      const response = await api.post(`/api/notes`, note);
      if (response.success) {
        return response.data;
      }
    } catch (error) {
      console.log("Cannot create note:", error.message);
    }
    return null;
  },
  
  updateNote: async (id, note) => {
    try {
      const response = await api.put(`/api/notes/${id}`, note);
      if (response.success) {
        return response.data;
      }
    } catch (error) {
      console.log("Cannot update note:", error.message);
    }
    return null;
  },
  
  deleteNote: async (id) => {
    try {
      const response = await api.delete(`/api/notes/${id}`);
      if (response.success) {
        return true;
      }
    } catch (error) {
      console.log("Cannot delete note:", error.message);
    }
    return false;
  }
};

export default noteService;
