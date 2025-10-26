import { compileMDX } from "next-mdx-remote/rsc";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrismPlus from "rehype-prism-plus";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import { type Options as RehypeAutolinkOptions } from "rehype-autolink-headings";
import { defaultSchema } from "hast-util-sanitize";
import { toString } from "hast-util-to-string";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";

export type TocItem = {
  id: string;
  title: string;
  depth: number;
};

function createTocPlugin(toc: TocItem[]) {
  return () => (tree: unknown) => {
    visit(tree as any, "element", (node: any) => {
      if (!node || typeof node !== "object") return;
      if (!["h2", "h3"].includes(node.tagName)) return;

      const id = node.properties?.id as string | undefined;
      if (!id) return;

      toc.push({
        id,
        title: toString(node),
        depth: node.tagName === "h2" ? 2 : 3,
      });
    });
  };
}

const autolinkOptions: RehypeAutolinkOptions = {
  behavior: "wrap",
  properties: {
    className: ["group relative no-underline"],
  },
};

const sanitizeSchema = (() => {
  const schema = JSON.parse(JSON.stringify(defaultSchema));
  schema.attributes ??= {};
  schema.attributes["*"] = [
    ...(schema.attributes["*"] ?? []),
    "className",
    "style",
    "id",
  ];
  schema.attributes.a = [
    ...(schema.attributes.a ?? []),
    "href",
    "target",
    "rel",
    "title",
    "className",
  ];
  schema.tagNames = [
    ...(schema.tagNames ?? []),
    "img",
    "hr",
    "video",
    "source",
    "figure",
    "figcaption",
  ];
  return schema;
})();

export async function compileArticleMdx(source: string) {
  const toc: TocItem[] = [];

  const { content } = await compileMDX({
    source,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkBreaks],
        rehypePlugins: [
          rehypeSlug,
          [rehypeAutolinkHeadings, autolinkOptions],
          rehypePrismPlus,
          [rehypeSanitize, sanitizeSchema],
          createTocPlugin(toc),
        ],
      },
    },
  });

  return { content, toc };
}
