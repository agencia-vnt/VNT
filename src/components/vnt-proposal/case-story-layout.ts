/** A case is authored as prose. Put each heading's illustrations beside that prose. */
type Block = {
  type: string;
  name?: string | null;
  depth?: number;
  attributes?: Array<{ type: "mdxJsxAttribute"; name: string; value: string }>;
  children?: Block[];
};

function flow(
  name: string,
  className: string,
  children: Block[],
  illustrated?: boolean,
): Block {
  const attributes: NonNullable<Block["attributes"]> = [
    { type: "mdxJsxAttribute", name: "className", value: className },
  ];
  if (illustrated !== undefined) {
    attributes.push({
      type: "mdxJsxAttribute",
      name: "data-illustrated",
      value: String(illustrated),
    });
  }
  return { type: "mdxJsxFlowElement", name, attributes, children };
}

function isIllustration(node: Block) {
  return (
    (node.type === "mdxJsxFlowElement" &&
      (node.name === "Figure" || node.name === "Grid")) ||
    (node.type === "paragraph" &&
      !!node.children?.length &&
      node.children.every((child) => child.type === "image"))
  );
}

export function caseStoryLayout({ sticky = false }: { sticky?: boolean } = {}) {
  return (tree: { children: Block[] }) => {
    const rows: Block[] = [];
    const panels: Block[] = [];
    let copy: Block[] = [];
    let media: Block[] = [];
    function flush() {
      if (copy.length === 0 && media.length === 0) return;
      rows.push(
        flow(
          "section",
          "vp-case-story-row vp-case-grid",
          [
            ...(copy.length ? [flow("div", "vp-case-story-copy", copy)] : []),
            ...(media.length ? [flow("div", "vp-case-story-media", media)] : []),
          ],
          media.length > 0,
        ),
      );
      if (sticky) {
        panels.push(
          flow("div", "vp-case-sticky-panel vp-case-grid", [
            flow(
              "div",
              "vp-case-sticky-heading vp-case-story-copy",
              structuredClone(copy.filter((node) => node.type === "heading")),
            ),
            flow(
              "div",
              "vp-case-sticky-copy vp-case-story-copy",
              structuredClone(copy.filter((node) => node.type !== "heading")),
            ),
            flow("div", "vp-case-sticky-visual", structuredClone(media)),
          ]),
        );
      }
      copy = [];
      media = [];
    }
    for (const node of tree.children) {
      // Existing case files start with an editorial MDX comment.
      if (node.type === "mdxFlowExpression") continue;
      if (
        node.type === "heading" &&
        (media.length || copy.some((part) => part.type !== "heading"))
      ) {
        flush();
      }
      if (isIllustration(node)) media.push(node);
      else copy.push(node);
    }
    flush();
    tree.children =
      sticky && rows.length
        ? [
            flow("CaseStickyStory", "", [
              flow("div", "vp-case-sticky-stage", panels),
              flow("div", "vp-case-sticky-steps", rows),
            ]),
          ]
        : rows;
  };
}
