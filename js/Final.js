$(function () {
    const $nav = $("nav");
    const $footer = $("footer");

    // 載入共用導覽列與頁尾（導覽列載入失敗時提供備援連結）
    $nav.load("nav.html", function (_, status) {
        if (status === "error") {
            $nav.html('<a href="p2.html">Take A Break</a>');
        }
    });
    $footer.load("footer.html");

    // 漢堡選單點擊切換導覽列顯示/收合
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

    // 非同步讀取 todo.json 並依完成狀態分流渲染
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

    // To-Do List 頁籤切換（未完成 / 已完成）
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

    // 燈箱關閉與清空圖片來源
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

    // Swiper 輪播初始化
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

/*
 * Final.js 功能備註：
 * - 動態載入共用 nav.html 與 footer.html（含導覽列失敗備援）
 * - 控制漢堡選單的滑動展開/收合
 * - 讀取 js/todo.json 並依完成狀態渲染待辦清單與方塊進度條
 * - 切換待辦清單頁籤（未完成的 / 已完成的）
 * - 單圖燈箱開啟、關閉（按鈕、背景點擊、Esc 鍵）
 * - 初始化首頁 Swiper 輪播
 */