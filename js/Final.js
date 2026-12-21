$(function () {
    const $nav = $("nav");
    const $footer = $("footer");

    $nav.load("nav.html", function (_, status) {
        if (status === "error") {
            $nav.html('<a href="p2.html">Take A Break</a>');
        }
    });
    $footer.load("footer.html");

    $(".menu").on("click", function () {
        $nav.stop(true, true).slideToggle(200);
    });

    // To-Do List 頁籤切換
    $("aside .list").on("click", function () {
        const $this = $(this);
        const panel = $this.data("panel") || $this.data("file");

        $this.addClass("active").siblings().removeClass("active");
        $(".todo-panel").removeClass("is-active");
        $(`.todo-panel[data-panel="${panel}"]`).addClass("is-active");
    });

    // 燈箱開啟（攔截 .fancybox 預設開分頁行為）
    const $lightbox = $("#lightbox");
    const $lightboxImg = $("#lightbox-img");
    const $lightboxCaption = $("#lightbox-caption");

    $(".fancybox").on("click", function (e) {
        e.preventDefault();
        const href = $(this).attr("href");
        const title = $(this).attr("title") || $(this).find("h2").text() || "";

        $lightboxImg.attr({ src: href, alt: title });
        $lightboxCaption.text(title);
        $lightbox.addClass("is-open").attr("aria-hidden", "false");
    });

    function closeLightbox() {
        $lightbox.removeClass("is-open").attr("aria-hidden", "true");
        $lightboxImg.attr("src", "");
    }

    $(".lightbox-close").on("click", closeLightbox);

    $lightbox.on("click", function (e) {
        if (e.target === this) {
            closeLightbox();
        }
    });

    $(document).on("keydown", function (e) {
        if (e.key === "Escape" && $lightbox.hasClass("is-open")) {
            closeLightbox();
        }
    });

    // Swiper
    if (typeof Swiper !== "undefined") {
        new Swiper(".mySwiper", {
            speed: 3000,
            spaceBetween: 0,
            centeredSlides: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true
            },
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev"
            }
        });
    }
});