


- prioritize to use components from rsuite and class from react instead of create new class from css 
- for displaying, try to use flex or <Row> <Column> of rsuite

- If the feature require new api, please create or update new api in src/services folder. in case new api is new and not belong to any existed file, feel free to create new api file in src/services to adapt. Please following this format to add some api

<!-- import api from "./api";

const contactService = {
  sendContact: async (contact) => {
    try {
      const response = await api.post(`/api/contacts`, contact);

      if (response.success && response.data?.id) {
        return response.data.id;
      }
    } catch (error) {
      console.log("Can not send contact ", error.message);
    }

    return false;
  },
};

export default contactService; -->



