// Projects that devlog posts can belong to.
//
//   slug  - what you put in a post's front matter (`project: wallos`)
//   name  - display name
//   home  - true = its latest post is listed in the homepage devlog section
//
// To give a post to a project that isn't on the homepage, add it here with
// `home: false`. It will still show up in the full devlog list.
export default [
	{ slug: "wallos", name: "WallOS", home: true },
	{ slug: "wallshell", name: "WallShell", home: true },
	{ slug: "apollo", name: "Apollo", home: true },
	
	// Not a project. A catch-all for general posts (complaints, things I found interesting, etc).
	{ slug: "notes", name: "Notes", home: true },
];
