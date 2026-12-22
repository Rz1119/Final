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

    // ===== To-Do List：從 JSON 讀取資料 =====

    // 把數字變成方塊，例如 (3, 10) → ■■■□□□□□□□
    function makeBar(value, max) {
        return "■".repeat(value) + "□".repeat(max - value);
    }

    // 建立一個項目 <li>
    function makeItem(task) {
        const $li = $("<li>");

        $li.append(task.done ? "☑ " : "☐ ");
        $li.append($("<span>").addClass("todo-heading").text(task.title));

        if (task.description) {
            $li.append($("<p>").text(task.description));
        }

        $.each(task.details || [], function (_, item) {
            let text = "• " + item.label;

            // 有 max 才畫進度條，沒有就只顯示文字
            if (item.max) {
                text += " " + makeBar(item.value, item.max);
            }

            $li.append($("<p>").text(text));
        });

        return $li;
    }

    // 把項目放進指定的便利貼
    function renderPanel(panel, tasks, emptyText) {
        const $ul = $(`.todo-panel[data-panel="${panel}"] ul`).empty();

        if (tasks.length === 0) {
            $ul.append(makeItem({ title: "無", description: emptyText }));
            return;
        }

        $.each(tasks, function (_, task) {
            $ul.append(makeItem(task));
        });
    }

    $.getJSON("js/todo.json")
        .done(function (data) {
            const todoTasks = data.tasks.filter(task => !task.done);
            const doneTasks = data.tasks.filter(task => task.done);

            renderPanel("todo", todoTasks, data.emptyMessage.todo);
            renderPanel("done", doneTasks, data.emptyMessage.done);
        })
        .fail(function (_, status, error) {
            console.error("todo.json 讀取失敗：", status, error);
            $(".todo-panel ul").html("<li>資料讀取失敗，請確認 js/todo.json</li>");
        });

    // To-Do List 頁籤切換
    $("aside .list").on("click", function () {
        const $this = $(this);
        const panel = $this.data("panel");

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