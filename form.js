
const form = document.querySelector("#basvuru");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    document.querySelector("#basvuru-ileti").textContent =
        "Başvurunuz alındı.";

    form.reset();
});
