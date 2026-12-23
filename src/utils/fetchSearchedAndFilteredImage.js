import axios from "axios";

export const fetchSearchedAndFilteredImage = async (searchTerm, filter) => {
  try {
    const res = await axios.get("/api/image/searchFilter", {
      params: {
        searchItem: searchTerm.trim(),
        filterData: filter,
      },
    });

    return { success: true, data: res.data};
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.message ||
        "Unable to fetch images.",
    };
  }
};