// Directory data file for src/ 
//
// The Eleventy input is the repo root (so posts/ and assets/ can live at the top level), 
// which means a page's output path mirrors its source path. 
// Without this file, src/index.html would be published at /src/ instead of the site root.
//
export default {
	permalink: (data) => {
		const stem = data.page.filePathStem.replace(/^\/src/, "");
		return stem.endsWith("/index") ? `${stem}.html` : `${stem}/index.html`;
	},
};