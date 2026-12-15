

// routes to travel to from the sidebar
const routes = 
{
    home: {file: "pages/home.html", title: "home"},
    about: {file: "pages/about.html", title: "about"},
    art: {file: "pages/art.html", title: "art"},
    music: {file: "pages/music.html", title: "music"},
    code: {file: "pages/code.html", title: "code"},
    blog: {file: "pages/blog.html", title: "blog"},
    shop: {file: "pages/shop.html", title: "shop"},
    links: {file: "pages/links.html", title: "links"},
    contact: {file: "pages/contact.html", title: "contact"},
};

const DEFAULT_ROUTE = "home";

// removes page name from URL 
function getRouteName()
{
    return location.hash.replace(/^#\/?/, "") || DEFAULT_ROUTE;
}

// marks pages that are too tall to fit on screen
function checkPageLength()
{
    const header = document.querySelector(".header");
    const main = document.getElementById("content");
    // 23 is the borders and padding around them
    const isLong = header.offsetHeight + main.offsetHeight + 23 > window.innerHeight;
    main.parentElement.classList.toggle("long", isLong);
}

async function renderBlog(name)
{
    const content = document.getElementById("content");
    const file = name.split("/")[1];

    try
    {
        if (!file)
        {
            // looks for the list of posts 
            const response = await fetch("posts/posts.json");
            if (!response.ok)
            {
                throw new Error(response.status)
            }
            const posts = await response.json();
            content.innerHTML = '<h2 class="page-title">BLOG</h2><div class="post-list">' +
            posts.map(post => `<p>${post.date} - <a href="#/blog/${post.file}">${post.title}</a></p>`).join("") +
            '</div>';
        }
        else
        {
            const response = await fetch(`posts/${encodeURIComponent(file)}.md`);

            if (!response.ok)
            {
                throw new Error(response.status);
            } 
            const markdown = await response.text();
            content.innerHTML = '<h2 class="page-title">BLOG</h2><div class="post-body">' +
                marked.parse(markdown) +
                '</div><p><a href="#/blog">&larr; back to blog</a></p>';
        }
        document.title = "blog | recme";
    }
    catch (err)
    {
        content.innerHTML = '<h2 class="page-title">Couldn&#39;t load this page</h2>';
        console.error("Failed to load blog", name, err);
    }

    window.scrollTo(0, 0);
}


// show page that matches URL
async function renderRoute()
{
    const content = document.getElementById("content");
    const name = getRouteName();
    const route = routes[name];

    // blog logic
    if (name === "blog" || name.startsWith("blog/"))
    {
        highlightActiveLink("blog");
        await renderBlog(name);
        return;
    }

    highlightActiveLink(name);

    if (!route)
    {
        content.innerHTML = '<h2 class="page-title">Page not found</h2><p><a href="#/home">Go home</a></p>';
        document.title = "not found | recme";
        return;
    }

    try
    {
        const response = await fetch(route.file);
        if (!response.ok)
        {
            throw new Error(response.status);
        }
        content.innerHTML = await response.text();
        document.title = `${route.title} | recme`;
    }
    catch (err)
    {
        content.innerHTML = '<h2 class="page-title">Couldn&#39;t load this page</h2>';
        console.error("Failed to load", route.file, err);
    }

    window.scrollTo(0, 0);
}

function highlightActiveLink(name)
{
    document.querySelectorAll("[data-route]").forEach(link => {
    link.classList.toggle("active", link.dataset.route === name);
    });
}

// loads sidebar once, then listens to URL
async function init()
{
    const response = await fetch("sidebar.html");
    document.getElementById("sidebar-container").innerHTML = await response.text();

    // runs everytime after # changes
    window.addEventListener("hashchange", renderRoute);

    // also runs once on first page load
    renderRoute();

    // rechecks when the page changes, images load, or the window resizes
    new ResizeObserver(checkPageLength).observe(document.getElementById("content"));
    window.addEventListener("resize", checkPageLength);
}

init();
