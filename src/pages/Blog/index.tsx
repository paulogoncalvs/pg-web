import type { FunctionalComponent } from "preact";

import { useLocation } from "wouter-preact";

import { getBlogPostSlug } from "@/utils/blog";

import BlogList from "./BlogList";
import BlogPost from "./BlogPost";

interface BlogPageProps {
  path?: string;
}

const BlogPage: FunctionalComponent<BlogPageProps> = ({ path }) => {
  const [location] = useLocation();

  const currentPath = (path ?? location).split("?")[0];

  if (getBlogPostSlug(currentPath)) {
    return <BlogPost path={currentPath} />;
  }

  return <BlogList path={currentPath} />;
};

export default BlogPage;
