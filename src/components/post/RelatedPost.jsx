import { Col, Row, Placeholder, Loader, Message, Content, Tag } from "rsuite";
import PostCard from "@/components/post/PostCard";

const renderRelatedPost = (postList=[]) => {

  const navigateToDetail = () => {
    router.push(`/posts/${_id}`);
  };
  
  return (
    <div className="source-list-grid" style={{gap: "100px"}}>
      {postList.map((item) => (
        <PostCard key={item.id} {...item} />
      ))}
    </div>
  );
};

function RelatedPost({posts}) {
  return (
    <Content className="container mt-3 mb-5">
      <hr></hr>
      <h3 className="text-center pt-4">BÀI VIẾT CÙNG CHỦ ĐỀ</h3>
      <Row className="d-flex justify-content-center" >
        <Col xs={24} md={24} lg={24}>
            <div className="ps-lg-3">{renderRelatedPost(posts)}</div>
        </Col>
      </Row>
    </Content>
  );
}

export default RelatedPost;
