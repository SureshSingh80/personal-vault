import axios from "axios";

export const fetchSearchedAndFilteredAudio = async (
  searchItem,
  filterData
) => {
  try {
    const res = await axios.get("/api/audio/searchFilter", {
      params: {
        searchItem: searchItem.trim(),
        filterData,
      },
    });

    return {
      success: true,
      data: res.data,
    };

  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.message ||
        "Unable to fetch audio files.",
    };
  }
};