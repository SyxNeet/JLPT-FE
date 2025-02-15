import Image from "next/image";
import { useState } from "react";
import SmartCarousel from "../common/SmartCarousel";

function ProjectDemo({ images = [] }) {
  const [imageList] = useState(images);

  return (
    <div className="container fluid text-center">
      {imageList.map((item, index) => (
        <div className="my-4" key={index}>
          <Image
            className="rounded-4 image-demo-our-work"
            src={item}
            width={720}
            height={360}
            alt="Mission"
            style={{
              width: "80%",
              height: "auto",
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default ProjectDemo;
