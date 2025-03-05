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
  enrollments,
  level,
  year,
  type
}) {
  const router = useRouter();

  const rawDescription = getRawText(description);
  const navigateToDetail = () => {
    router.push(`/courses/${_id}/exam`);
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
            href={`/courses/${_id}/exam`}
          >
            <TextTruncated lines={3}>{title}</TextTruncated>
          </NavLink>
          {/* level */}
          <div>
            <Tag color="cyan" className="text-uppercase p-3">
              {level}
            </Tag>
          </div>
        </div>
        {/* <TextTruncated lines={3}>{description}</TextTruncated> */}
        <div class="d-flex justify-content-between mt-2 flex-column gap-2" style={{ color: 'gray'}}>
          {/* <div class="d-flex">
            <span class="mx-2" style={{ fontWeight: 'bold'}}>+ {enrollments} lượt làm bài</span>
          </div> */}
          <div class="d-flex">
            <span class="mx-2">Năm {year}</span>
          </div>
        </div>
      </div>

      {/* Nút Vào thi */}
      <div class="d-flex justify-content-between p-3 align-items-center ">
        <div>
          <Tag className="" style={{ background: type === 'free' ? '#10B981' : 'linear-gradient(-45deg, #e81cff 0%, #40c9ff 100% )', color: 'white', borderRadius: "20px", padding: "0 10px 0 10px" }}>
            {type}
          </Tag>
        </div>
        <Tag className="p-2" style={{backgroundColor: '#FF7F75', color: 'white'}}>
          <TouchIcon width={24} height={24} />
          <span class="mx-2" style={{ fontWeight: 'bold' , fontSize: 15}}>Vào thi ngay</span>
        </Tag>
      </div>
    </div>
  );
}

export default QuizCard;
