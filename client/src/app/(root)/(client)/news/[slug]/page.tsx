import NewsDetail from "@/components/client/detail/NewsDetail";
import { sampleArticle, recommended } from "@/lib/newsDetailData";

export default function Page() {
  return (
    <NewsDetail
      article={sampleArticle}
      recommended={recommended}
      topAdImage="/images/temp/ad1.png"
      bottomAdImage="/images/temp/news2.png"
    />
  );
}