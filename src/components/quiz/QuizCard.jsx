import { useMemo } from "react";
import { useRouter } from "next/router";
import { Tag } from "rsuite";

import { getRawText } from "@/utils/stringUtils";
import NavLink from "../Navigation/NavLink";
import SafeImage from "../common/SafeImage";
import TextTruncated from "../common/TextTruncated";
import {
  MdRemoveRedEye,
  MdDownload,
} from "react-icons/md";

function QuizCard({
  _id,
  title,
  description,
  questionCount,
  duration
}) {
  const router = useRouter();

  const rawDescription = getRawText(description);
  const navigateToDetail = () => {
    router.push(`/quiz/${_id}`);
  };

  const renderPrice = ({is_free, price}) => {
    if (is_free) {
      return (
        <Tag className="ms-2 fw-700 text-uppercase" color="blue">
          free
        </Tag>
      );
    }

    // return price
    return  <div class="ms-2"><span class="text-danger" style={{fontSize: '20px'}}><b>{price} đ</b></span></div>
  }
  const renderViewCount = ({view_count, download_count}) => {
    return (
      <div class="">
        <span class="mx-2"><MdRemoveRedEye color="deepskyblue" size="20"/> {view_count}</span>
        <span class="mx-2"><MdDownload color="lightseagreen" size="20"/> {download_count}</span>
      </div>
    )
  }

  return (
    <div
      className="source-card-container cursor-pointer shadow-sm rounded "
      onClick={navigateToDetail}
    >
      <div className="d-flex flex-column justify-content-between p-3 h-100 ">
        <NavLink
          className="h5 fw-500 text-color-inherit"
          href={`/quiz/${_id}`}
        >
          {title}
        </NavLink>
        <TextTruncated lines={3}>{description}</TextTruncated>
        {/* <div class="d-flex gap-5 justify-content-between align-items-center my-2">
          {renderViewCount({questionCount , duration})}
          </div> */}
      
      </div>
    </div>
  );
}

export default QuizCard;
