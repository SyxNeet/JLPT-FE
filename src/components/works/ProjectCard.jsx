import Image from "next/image";
import { Tag, TagGroup } from "rsuite";
import NavLink from "../Navigation/NavLink";

function ProjectCard({ short_description, name, tags, thumbnail, id, slug }) {
  function renderListTag() {
    return tags.map((item, index) => <Tag key={index}>#{item}</Tag>);
  }
  return (
    <div className="project-card p-2 pt-4 rounded-4">
      <NavLink
        style={{ textDecoration: "none", color: "inherit" }}
        className="text-color-inherit"
        href={`/our-works/${slug}`}
      >
        <Image
          className="rounded-4"
          src={thumbnail}
          alt="Mission"
          sizes="100vw"
          style={{
            width: "100%",
            objectFit: "fill",
          }}
          width={500}
          height={300}
        />
        <div className="course-card-content py-3 px-2">
          <h6>
            <b>{name}</b>
          </h6>
          <p className="text-muted">
            <small>{short_description}</small>
          </p>
          <div className="course-meta-container">
            <TagGroup>{renderListTag()}</TagGroup>
          </div>
        </div>
      </NavLink>
    </div>
  );
}

export default ProjectCard;
