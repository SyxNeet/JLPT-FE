

const API_HOST = "https://api.xmentor.vn";
module.exports = {
    siteUrl: 'https://xmentor.vn', // Replace with your site's URL
    generateRobotsTxt: true,
    additionalPaths: async (config) => {
        const paths = [];
    
        // Example: Fetch dynamic paths from an API or database
        const slugCourseFetch = fetch(`${API_HOST}/api/slugs/courses`);
        const srcFetch = fetch(`${API_HOST}/api/slugs/source-code`);
        const ourWorkFetch = fetch(`${API_HOST}/api/slugs/our-work`);
        const postFetch = fetch(`${API_HOST}/api/slugs/post`);


        const [courses, sourceCodes, ourwork, posts ] = await Promise.all([slugCourseFetch, srcFetch, ourWorkFetch, postFetch]);

        const coursesData = await courses.json();
        const sourceCodesData = await sourceCodes.json();
        const ourWorkData = await ourwork.json();
        const postData = await posts.json();
        
        coursesData.data.slugs.forEach((slug) => {
          paths.push({
            loc: `/vi/courses/${slug}`, // Adjust this to match your route structure
            lastmod: new Date().toISOString(),
          });
        });

        sourceCodesData.data.slugs.forEach((slug) => {
            paths.push({
              loc: `/vi/sources/${slug}`, // Adjust this to match your route structure
              lastmod: new Date().toISOString(),
            });
          });

        ourWorkData.data.slugs.forEach((slug) => {
          paths.push({
            loc: `/vi/our-works/${slug}`, // Adjust this to match your route structure
            lastmod: new Date().toISOString(),
          });
        });

        postData.data.slugs.forEach((slug) => {
          paths.push({
            loc: `/vi/posts/${slug}`, // Adjust this to match your route structure
            lastmod: new Date().toISOString(),
          });
        });
    
        return paths;
      },
  };
  