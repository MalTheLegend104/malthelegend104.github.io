import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import projects from "./src/_data/projects.js";
import markdownItAnchor from "markdown-it-anchor";

const projectBySlug = new Map(projects.map((p) => [p.slug, p]));

export default function (eleventyConfig) {
	// Build-time syntax highlighting for fenced code blocks
	eleventyConfig.addPlugin(syntaxHighlight);
	
	// Give every markdown heading an id 
	eleventyConfig.amendLibrary("md", (md) => md.use(markdownItAnchor));

	// Files copied to the output untouched.
	eleventyConfig.addPassthroughCopy({
		"src/style.css": "style.css",
		"src/script.js": "script.js",
		"assets": "assets",
	});

	// The repo root is the input folder, so keep non-page markdown out of the build.
	eleventyConfig.ignores.add("README.md");

	// Markdown posts are NOT run through a template engine first. 
	// Otherwise C code like `{{ 0 }}` or `{% ... %}` inside a post would be treated as template syntax.

	// All devlog posts, oldest -> newest. 
	// Layouts use this order for prev/next, and reverse it for "newest first" lists.
	eleventyConfig.addCollection("devlog", (api) => {
		const posts = api.getFilteredByGlob("posts/*.md");
		for (const post of posts) {
			const slug = post.data.project;
			if (!projectBySlug.has(slug)) {
				const known = [...projectBySlug.keys()].join(", ");
				throw new Error(
					`${post.inputPath}: unknown project "${slug}". Known projects: ${known}. ` +
					`Add new ones in src/_data/projects.js.`
				);
			}
			if (!post.data.title) {
				throw new Error(`${post.inputPath}: missing "title" in front matter.`);
			}
		}
		return posts;
	});

	// YYYY-MM-DD
	eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));

	// Newest post for a given project slug.
	eleventyConfig.addFilter("latestFor", (posts, slug) =>
		posts.filter((p) => p.data.project === slug).at(-1)
	);

	// "wallos" -> "WallOS"
	eleventyConfig.addFilter("projectName", (slug) => projectBySlug.get(slug)?.name ?? slug);

	// Only the posts belonging to one project, still oldest -> newest
	eleventyConfig.addFilter("inProject", (posts, slug) =>
		posts.filter((p) => p.data.project === slug)
	);

	return {
		dir: { input: ".", output: "_site", includes: "src/_includes", data: "src/_data" },
		htmlTemplateEngine: "njk",
		markdownTemplateEngine: false,
	};
}
