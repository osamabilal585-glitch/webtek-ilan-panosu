
// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = {
    "on-yuz": "Ön yüz",
    "arka-uc": "Arka uç",
    veri: "Veri",
    sistem: "Sistem"
};

let ilanlar = [];
const DEPO_ANAHTARI = "basvuracaklarim";

let liste = JSON.parse(
    localStorage.getItem(DEPO_ANAHTARI) || "[]"
);

function sayaciGuncelle() {
    $("#liste-sayisi").textContent = liste.length;
}

function durum(tur, mesaj) {
    $("#durum").dataset.durum = tur;
    $("#durum").textContent = mesaj;
}

function kart(ilan) {
    const li = document.createElement("li");
    li.className = "kart";
    li.dataset.id = ilan.id;

    const baslik = document.createElement("h3");
    baslik.textContent = ilan.pozisyon;

    const firma = document.createElement("p");
    firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

    const bilgi = document.createElement("p");
    bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
        `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

    const aciklama = document.createElement("p");
    aciklama.textContent = ilan.aciklama;

    const buton = document.createElement("button");

buton.type = "button";
buton.className = "basvur";

buton.textContent = liste.includes(ilan.id)
    ? "Listemden çıkar"
    : "Listeme ekle";

li.append(baslik, firma, bilgi, aciklama, buton);
    return li;
}

function ciz(liste) {
    $("#ilanlar").replaceChildren(...liste.map(kart));

    if (liste.length === 0)
        durum("bos", "Gösterilecek ilan yok.");
    else
        durum("veri", `${liste.length} ilan`);
}

async function baslat() {
    durum("yukleniyor", "İlanlar yükleniyor…");

    try {
        const yanit = await fetch(ADRES);

        if (!yanit.ok) {
            throw new Error(`HTTP ${yanit.status}`);
        }

        ilanlar = await yanit.json();

        ciz(ilanlar);

    } catch (hata) {
        durum("hata", "İlanlar yüklenemedi: " + hata.message);
    }
}


function filtrele() {
    const alan = $("#alan").value;
    const arama = $("#arama").value
        .trim().toLocaleLowerCase("tr");

    const sonuc = ilanlar.filter(ilan => {
        const alanUygun =
            alan === "" || ilan.alan === alan;

        const metinUygun =
            ilan.pozisyon.toLocaleLowerCase("tr").includes(arama) ||
            ilan.firma.toLocaleLowerCase("tr").includes(arama);

        return alanUygun && metinUygun;
    });

    ciz(sonuc);
}

$("#alan").addEventListener("change", filtrele);
$("#arama").addEventListener("input", filtrele);


$("#ilanlar").addEventListener("click", function (event) {
    const buton = event.target.closest(".basvur");

    if (!buton) return;

    const id = Number(buton.closest(".kart").dataset.id);

    if (liste.includes(id)) {
        liste = liste.filter(no => no !== id);
    } else {
        liste.push(id);
    }

    localStorage.setItem(
        DEPO_ANAHTARI,
        JSON.stringify(liste)
    );

    sayaciGuncelle();
    filtrele();
});

sayaciGuncelle();
baslat();

