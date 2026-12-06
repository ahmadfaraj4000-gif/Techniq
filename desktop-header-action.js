// Supply the desktop action on pages with a supplemental header.
const desktop = matchMedia("(min-width: 1101px)");
let mounted;
function updateDesktopAction() {
  if (mounted) { mounted.remove(); mounted = null; }
  if (!desktop.matches) return;
  const actions = document.createElement("template");
  actions.innerHTML = "<div class=\"desktop-customer-actions\"><a class=\"studio-social\" href=\"https://www.instagram.com/techniqskinandbeauty\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Techniq Skin &amp; Beauty on Instagram\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"6\"></rect><circle cx=\"12\" cy=\"12\" r=\"4.5\"></circle><circle cx=\"18\" cy=\"6\" r=\"1\" fill=\"currentColor\" stroke=\"none\"></circle></svg></a><a class=\"desktop-primary-action\" href=\"https://book.squareup.com/appointments/akl2v1sa6lvvyg/location/LPYHQ6EDHX53D/services\">Book Now</a></div>";
  const group = actions.content.firstElementChild;
  const primary = group.querySelector(".desktop-primary-action");
  const host = document.querySelector(".studio-controls");
  if (host) {
    host.append(group);
    mounted = group;
  } else {
    const header = document.createElement("header");
    header.className = "desktop-action-bar";
    const home = document.createElement("a");
    home.href = "index.html";
    home.textContent = "Techniq Skin & Beauty";
    header.append(home, group);
    document.body.prepend(header);
    mounted = header;
  }
}
updateDesktopAction();
desktop.addEventListener("change", updateDesktopAction);
