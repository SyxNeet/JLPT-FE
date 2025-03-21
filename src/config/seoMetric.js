export const defaultMetaData = {
  title: "Khodethi JLPT",
  description:
    "Truy cập các bài kiểm tra thực hành với chứng chỉ Nhật Bản. Học tập và thực hành theo tốc độ ưa thích của bạn bằng cách sử dụng nội dung độc quyền của chúng tôi. Hãy nâng cao kỹ năng của bạn ngay hôm nay để mở đường cho một tương lai hứa hẹn hơn.",
  favicon: "/favicon.ico",
  // image: "/images/default-og-image.jpg",
};

export const getCombineMetaData = (metaData) => {
  return { ...defaultMetaData, ...metaData };
};
