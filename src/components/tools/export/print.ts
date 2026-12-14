// PDF export without a library: the browser's own print dialog, limited to
// one element. globals.css hides everything else while `print-one` is on the
// root, and switches the dark theme to light ink on white paper.

export function printElement(element: HTMLElement) {
  const root = document.documentElement;
  element.setAttribute("data-print-root", "");
  root.classList.add("print-one");
  const cleanup = () => {
    element.removeAttribute("data-print-root");
    root.classList.remove("print-one");
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  window.print();
  // Some browsers return from print() without firing afterprint.
  setTimeout(cleanup, 1000);
}
