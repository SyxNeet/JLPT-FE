import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import PageContainer from "@/components/common/PageContainer";
import ExamSimulator from "@/components/sections/ExamSimulator";
import IntroductionSection from "@/components/sections/IntroductionSection";
import TopReviews from "@/components/sections/TopReviews";
import { courseService } from "@/services";
import { combineListLocales } from "@/config/localeConfig";

export async function getStaticProps({ locale }) {
  const response = await courseService.getTrendingCourses();
  const translation = await serverSideTranslations(
    locale,
    combineListLocales("home")
  );

  return {
    props: {
      ...response,
      ...translation,
    },
  };
}

export default function Home({ bestCourses, trendingCourses }) {
  return (
    <PageContainer metaData={{
      canonicalUrl: `https://xmentor.vn`,
      isFollow: true,
    }}>
      <IntroductionSection />
      <ExamSimulator />
      <TopReviews />
    </PageContainer>
  );
}
