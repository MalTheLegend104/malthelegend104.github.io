// Applies to every post in this folder.
export default {
	layout: "post.njk",
	permalink: (data) => `/devlog/${data.page.fileSlug}/`,
};
