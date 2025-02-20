import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useEffect } from "react";

import PageContainer from "@/components/common/PageContainer";
import ExamSimulator from "@/components/sections/ExamSimulator";
import IntroductionSection from "@/components/sections/IntroductionSection";
import TopReviews from "@/components/sections/TopReviews";
import { courseService } from "@/services";
import { combineListLocales } from "@/config/localeConfig";

import { useBodyClass } from "@/hooks/useBodyClass";
import { useHeaderClass } from "@/hooks/useHeaderClass";

export async function getStaticProps({ locale }) {
  // const response = await courseService.getTrendingCourses();
  const translation = await serverSideTranslations(
    locale,
    combineListLocales("home")
  );

  return {
    props: {
      // ...response,
      ...translation,
    },
  };
}

export default function Home({ bestCourses, trendingCourses }) {
  useBodyClass("background-home");
  useHeaderClass("header-transparent");

  return (
    <PageContainer metaData={{
      isFollow: true,
    }}>
      <IntroductionSection />
      <ExamSimulator />
      {/* <TopReviews /> */}
    </PageContainer>
  );
}
