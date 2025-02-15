import { Tag, TagGroup } from "rsuite";

function ProjectInfoCard({
  name,
  platform,
  technical = [],
  database = [],
  category,
  tags = [],
}) {
  function renderListTag() {
    return tags.map((item, index) => <Tag key={index}>#{item}</Tag>);
  }
  function renderListTechnical() {
    return [...technical, ...database].join(",");
  }
  return (
    <div className="shadow-sm p-2 rounded-4">
      <div className="py-3 px-2">
        <p className="my-3">
          <span>
            <b>Product Name: </b>
          </span>
          <span>{name}</span>
        </p>
        <p className="my-3">
          <span>
            <b>Platform: </b>
          </span>
          <span>{platform}</span>
        </p>
        <p className="my-3">
          <span>
            <b>Technical: </b>
          </span>
          <span>{renderListTechnical()}</span>
        </p>
        <p className="my-3">
          <span>
            <b>Domain: </b>
          </span>
          <span>{category}</span>
        </p>
        <div className="course-meta-container">
          <TagGroup>{renderListTag()}</TagGroup>
        </div>
      </div>
    </div>
  );
}

export default ProjectInfoCard;
