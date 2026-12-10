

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

// keeps header in the page
function hoistTitle()
{
    // const content = document.getElementById("content");
    // const wrapper = content.parentElement;

    // // removes heading from prev page
    // wrapper.querySelectorAll(":scope > .page-title").forEach(el => el.remove());

    // const first = content.firstElementChild;
    // if (first && /^H[12]$/.test(first.tagName))
    // {
    //     first.classList.add("page-title");
    //     wrapper.insertBefore(first, content);
    // }
} 

function onScrollHeader()
{
    var header = document.getElementById("header");
    var sticky = header.offsetTop;

    if (window.scrollY > sticky)
    {
        header.classList.add("sticky");
    }
    else
    {
        header.classList.remove("sticky");
    }
}

// show page that matches URL
async function renderRoute()
{
    const content = document.getElementById("content");
    const name = getRouteName();
    const route = routes[name];


    highlightActiveLink(name);

    if (!route)
    {
        content.innerHTML = '<h2>Page not found</h2><p><a href="#/home">Go home</a></p>';
        hoistTitle();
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
        hoistTitle();
        document.title = `${route.title} | recme`;
    }
    catch (err)
    {
        content.innerHTML = "<h2>Couldn't load this page</h2>";
        hoistTitle();
        console.error("Failed to load", route.file, err);
    }

    content.scrollTo(0, 0);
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

    window.addEventListener("scroll", onScrollHeader);
}

init();
