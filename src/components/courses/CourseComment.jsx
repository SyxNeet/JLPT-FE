import React, { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import TextTruncated from "@/components/common/TextTruncated";
import { Avatar } from "rsuite";
import useLocale from "@/hooks/useLocale";
import { localeItems } from "@/config/localeConfig";

function CourseComment({ content, user, createdAt }) {
  const { t: tButton } = useLocale(localeItems.button);
  const [isExpanded, setIsExpanded] = useState(false); // State để kiểm soát việc mở rộng nội dung
  const [showSeeMore, setShowSeeMore] = useState(false); // State để kiểm soát hiển thị nút "Xem thêm"
  const contentRef = useRef(null); // Ref để kiểm tra chiều cao của nội dung

  // Format the date to a more readable format
  const formattedDate = new Date(createdAt).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Hàm để kiểm tra xem nội dung có vượt quá số dòng giới hạn hay không
  useEffect(() => {
    if (contentRef.current) {
      const contentHeight = contentRef.current.scrollHeight;
      const lineHeight = parseInt(window.getComputedStyle(contentRef.current).lineHeight, 10);
      const maxHeight = lineHeight * 3; // Giới hạn 3 dòng

      if (contentHeight > maxHeight) {
        setShowSeeMore(true); // Hiển thị nút "Xem thêm" nếu nội dung vượt quá 3 dòng
      }
    }
  }, [content]);

  // Hàm để xử lý khi nhấn nút "Xem thêm" hoặc "Thu gọn"
  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={clsx("comment-container p-3 shadow-sm bg-white")} style={{ borderRadius: "30px" }}>
      <div className="d-flex align-items-center mb-2">
        <Avatar
          circle
          style={{ background: "#111", width: "3em", height: "3em", border: "7px solid #fff", borderRadius: "50%" }}
        >
          {user.profilePic ? (
            <img
              src={user.profilePic}
              alt="avatar"
              style={{ width: "100%", height: "100%", borderRadius: "50%" }}
            />
          ) : (
            getAvatarCharacter(user.profilePic)
          )}
        </Avatar>
        <div>
          <div className="fw-500">{user.name}</div>
          <div className="text-muted text-12">{formattedDate}</div>
        </div>
      </div>
      <div className="comment-content">
        <div
          ref={contentRef}
          style={{
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: isExpanded ? "unset" : 2, // Giới hạn số dòng nếu chưa mở rộng
            WebkitBoxOrient: "vertical",
            wordWrap: "break-word",
            overflowWrap: "break-word",
            whiteSpace: "normal",
          }}
        >
          {content}
        </div>
        {showSeeMore && (
          <button
            onClick={handleToggleExpand}
            className="text-primary text-12 p-0 border-0 bg-transparent"
            style={{ cursor: "pointer" }}
          >
            {isExpanded ? "Thu gọn" : "Xem thêm"}
          </button>
        )}
      </div>
    </div>
  );
}

// Hàm để lấy ký tự đầu tiên làm avatar nếu không có profilePic
const getAvatarCharacter = (name) => {
  return name ? name.charAt(0).toUpperCase() : "U";
};

export default CourseComment;