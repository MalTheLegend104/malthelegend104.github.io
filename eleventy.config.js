import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import markdownItAnchor from "markdown-it-anchor";
import projects from "./src/_data/projects.js";

const projectBySlug = new Map(projects.map((p) => [p.slug, p]));

// Posts can sit directly in posts/ or in a subfolder per category (posts/wallos/...).
const POSTS_GLOB = "posts/**/*.md";

export default function (eleventyConfig) {
	// Build-time syntax highlighting for fenced code blocks (```c, ```nasm, ...).
	eleventyConfig.addPlugin(syntaxHighlight);

	// Give every markdown heading an id (## Input Layer -> #input-layer) so posts can
	// link to their own sections.
	eleventyConfig.amendLibrary("md", (md) => md.use(markdownItAnchor));

	// Files copied to the output untouched.
	eleventyConfig.addPassthroughCopy({
		"src/style.css": "style.css",
		"src/script.js": "script.js",
		"assets": "assets",
	});

	// The repo root is the input folder, so keep non-page markdown out of the build.
	eleventyConfig.ignores.add("README.md");

	// Markdown posts are NOT run through a template engine first. Otherwise C code
	// like `{{ 0 }}` or `{% ... %}` inside a post would be treated as template syntax.
	// (Front matter and layouts still work normally.)

	// All devlog posts, oldest -> newest. Layouts use this order for prev/next,
	// and reverse it for "newest first" lists.
	eleventyConfig.addCollection("devlog", (api) => {
		const posts = api.getFilteredByGlob(POSTS_GLOB);
		for (const post of posts) {
			const slug = post.data.project;
			if (!projectBySlug.has(slug)) {
				const known = [...projectBySlug.keys()].join(", ");
				throw new Error(
					`${post.inputPath}: unknown project "${slug}". Known projects: ${known}. ` +
					`Add new ones in src/_data/projects.js.`
				);
			}
			// posts/<folder>/file.md: the folder is only for keeping things tidy, but it has
			// to agree with the front matter so a misfiled post gets caught at build time.
			// (Delete this check if you ever want folders that don't match categories.)
			const [, folder, ...rest] = post.inputPath.replace(/^\.\//, "").split("/");
			if (rest.length > 0 && folder !== slug) {
				throw new Error(
					`${post.inputPath}: this file is in the "${folder}" folder but its front matter ` +
					`says project: ${slug}. Move the file, or fix the project.`
				);
			}
			if (!post.data.title) {
				throw new Error(`${post.inputPath}: missing "title" in front matter.`);
			}
		}
		return posts;
	});

	// One entry per category that has at least one post, in the order they're listed in
	// projects.js: { slug, name, posts (newest first) }. Drives the filter links and the
	// /devlog/category/<slug>/ pages, so a category with no posts gets neither.
	eleventyConfig.addCollection("devlogCategories", (api) => {
		const posts = api.getFilteredByGlob(POSTS_GLOB);
		return projects
			.map((p) => ({
				slug: p.slug,
				name: p.name,
				posts: posts.filter((post) => post.data.project === p.slug).reverse(),
			}))
			.filter((c) => c.posts.length > 0);
	});

	// 2026-09-20 (always UTC, so dates never shift by a day)
	eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));

	// Newest post for a given project slug (posts must be oldest -> newest).
	eleventyConfig.addFilter("latestFor", (posts, slug) =>
		posts.filter((p) => p.data.project === slug).at(-1)
	);

	// Only the posts belonging to one project, still oldest -> newest.
	eleventyConfig.addFilter("inProject", (posts, slug) =>
		posts.filter((p) => p.data.project === slug)
	);

	// "wallos" -> "WallOS"
	eleventyConfig.addFilter("projectName", (slug) => projectBySlug.get(slug)?.name ?? slug);

	return {
		// Input is the repo root: posts/ and assets/ sit at the top level, and the
		// site itself (pages, layouts, data, css, js) lives in src/.
		dir: { input: ".", output: "_site", includes: "src/_includes", data: "src/_data" },
		htmlTemplateEngine: "njk",
		markdownTemplateEngine: false,
	};
}
