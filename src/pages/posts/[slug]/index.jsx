import PageContainer from "@/components/common/PageContainer";
import { postService } from "@/services";
import Image from "next/image";
import { useRouter } from "next/router";
import { Col, Row } from "rsuite";

import { combineListLocales } from "@/config/localeConfig";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import { locale } from "@/config/localeConfig";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState } from "react";
import { useMemo } from "react";
import { Nav } from "rsuite";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import RelatedPost from "@/components/post/RelatedPost";
import { format } from "date-fns";


const breadcrumbs = [
  {
    name: breadcrumbItems.home,
    url: "/",
    isActive: false,
  },
  {
    name: breadcrumbItems.posts,
    url: "/posts",
    isActive: false,
  },
];

export async function getServerSideProps({ params, locale }) {
  const post = await postService.getPostBySlug(params.slug);

  const relatedPost = await postService.getRelatedPost(params.slug);

  const translation = await serverSideTranslations(
    locale,
    combineListLocales("home", "ourWork")
  );

  return {
    props: {
      post,
	  relatedPost: relatedPost.data,
      ...translation,
    },
  };
}

function PostDetail({ post, relatedPost, locale }) {
  const router = useRouter();
  if (!post) {
    router.replace("/404");
  }

  const metaData = {
    title: `${post.title}`,
    ogTypeArticle: true,
    description: post.description,
    isFollow: true,
  };
  const { isMobile } = useScreenSize();
  const screenSize = useScreenSize();
  const breadcrumbItems = useMemo(
    () => [
      ...breadcrumbs,
        {
          name: post.title,
          isActive: true,
        },
    ],
    [post.title]
  );

  const formattedDate = format(new Date(post.createdAt), "HH:mm:ss - dd-MM-yyyy");

  return (
    <PageContainer
      metaData={metaData}>
      <div className="bg-gradient-1 py-5 d-flex justify-content-center align-items-center flex-wrap gap-4">
        <div className="my-5 d-flex justify-content-center flex-column align-items-center text-uppercase text-light">
          <div className="display-4">JLPT</div>
          <div>{"Your future's navigator"}</div>
        </div>
        <Image
          src="/images/about-us/key-success.svg"
          width={180}
          height={180}
          alt="Mission"
          style={{
            width: "auto",
          }}
        />
        <div></div>
      </div>

      <div className="container my-4">
        <Breadcrumb items={breadcrumbItems} />

        {/* TITLE */}
        <Row className="">
          <Col sm={24}>
            <h1>{post.title.toUpperCase()}</h1>
            <div>
              <i>
                Viết bởi: admin | {formattedDate}
              </i>
            </div>
          </Col>
          
          
        </Row>

        {/*CONTENT + MENU   */}
        <Row className="mt-5">
          <Col sm={24}>
            <div
              className=" text-justify "
              style={{ wordWrap: "break-word", overflowWrap: "break-word", whiteSpace: "normal" }}
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </Col>

        </Row>
      </div>

      <RelatedPost posts={relatedPost}></RelatedPost>
      
    </PageContainer>
  );
}

export default PostDetail;
