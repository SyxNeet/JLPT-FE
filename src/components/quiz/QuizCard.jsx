import { useMemo } from "react";
import { useRouter } from "next/router";
import { Tag } from "rsuite";

import { getRawText } from "@/utils/stringUtils";
import NavLink from "../Navigation/NavLink";
import SafeImage from "../common/SafeImage";
import TextTruncated from "../common/TextTruncated";

import TouchIcon from '@rsuite/icons/Touch';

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
  };

  return (
    <div
      className="source-card-container cursor-pointer rounded "
      onClick={navigateToDetail}
    >
      <div className="d-flex flex-column justify-content-between p-3 h-100 ">
        <div className="d-flex justify-content-between ">
          <NavLink
            className="h5 fw-500 text-color-inherit text-decoration-none"
            href={`/quiz/${_id}`}
          >
            <TextTruncated lines={3}>{title}</TextTruncated>
          </NavLink>
          {/* level */}
          <div>
            <Tag color="cyan" className="text-uppercase p-3">
              N1
            </Tag>
          </div>
        </div>
        {/* <TextTruncated lines={3}>{description}</TextTruncated> */}
        <div class="d-flex justify-content-between mt-2 flex-column gap-2" style={{ color: 'gray'}}>
          <div class="d-flex">
            <span class="mx-2" style={{ fontWeight: 'bold'}}>+ {questionCount} lượt làm bài</span>
          </div>
          <div class="d-flex">
            <span class="mx-2">Thời gian: {duration} phút</span>
          </div>
        </div>
      </div>

      {/* Nút Vào thi */}
      <div class="d-flex flex-row-reverse p-3 ">
        <Tag className="p-2" style={{backgroundColor: '#FF7F75', color: 'white'}}>
          <TouchIcon width={24} height={24} />
          <span class="mx-2" style={{ fontWeight: 'bold' , fontSize: 15}}>Vào thi ngay</span>
        </Tag>
      </div>
    </div>
  );
}

export default QuizCard;
