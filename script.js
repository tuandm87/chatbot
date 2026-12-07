// --- DỮ LIỆU TỪ VỰNG & CÂU HỎI TỪ FILE PYTHON GỐC ---
const DATA = {
    dong_y: ["có", "có chứ", "tất nhiên", "tất nhiên rồi", "muốn chứ", "cóa", "đồng ý luôn", "có lun", "được", "được chứ", "được luôn"],
    tu_choi: ["không", "không đâu", "tất nhiên là không", "tất nhiên là không rồi", "ko", "ko muốn", "không muốn"],
    meo: ["mèo", "mèo con", "meo", "mèo cưng", "boss", "mèo nhỏ", "hoàng thượng mèo"],
    cho: ["chó", "chó con", "chó nhà", "chó cỏ", "cún", "cún con", "cún cưng"],
    vui: ["vui", "zui", "rất vui", "rất zui", "vui vui", "zui zui", "hạnh phúc", "happy", "rất rất vui", "cũng vui vui", "cũm zui", "hơi vui", "vui lắm"],
    buon: ["buồn", "buồn bã", "buồn quá", "buồn ghê", "rất buồn", "buồn lắm", "sad", "huhu", "siêu buồn", "muốn khóc quá", "hơi buồn", "hơi muốn khóc"],
    chan_nan: ["chán", "chán nản", "chán chả buồn nói", "chả muốn làm gì", "nản ghê cơ", "chán thiệt"],
    gian_du: ["giận dữ", "giận", "bực mình", "khó chịu", "tức giận", "tức quá", "hơi khó chịu"],
    binh_thuong: ["bình thường", "chả có gì đặc biệt", "cũng thường thôi", "khác gì bình thường đâu", "thường thường"],
    quiz: {
        1: {
            cau_hoi: ["Hệ Mặt Trời có mấy hành tinh?", "Học thuyết cho rằng Trái Đất quay quanh Mặt Trời được gọi là gì?"],
            lua_chon: [["A. 7 hành tinh", "B. 8 hành tinh", "C. 9 hành tinh"], ["A. Thuyết Nhật tâm", "B. Thuyết Địa tâm", "C. Sự thật Vũ Trụ"]],
            dap_an: ["B", "A"]
        },
        2: {
            cau_hoi: ["Loài mèo lớn nhất thế giới là loài gì?", "Tên gọi nào sau đây là một tên gọi của một giống mèo?"],
            lua_chon: [["A. Sư tử", "B. Hổ", "C. Báo săn"], ["A. Mèo Tuxedo", "B. Mèo tam thể", "C. Mèo Xiêm"]],
            dap_an: ["B", "C"]
        },
        3: {
            cau_hoi: ["Chó có nằm ngủ mơ không?", "Chó có chế độ ăn như nào?"],
            lua_chon: [["A. Có", "B. Không", "C. Chưa có nghiên cứu khoa học"], ["A. Ăn thịt", "B. Ăn cỏ", "C. Ăn tạp"]],
            dap_an: ["A", "C"]
        }
    }
};

// --- QUẢN LÝ TRẠNG THÁI (STATE MACHINE) ---
let state = {};

const chatBox = document.getElementById("chat-box");
const quickReplies = document.getElementById("quick-replies");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const restartBtn = document.getElementById("restart-btn");

function isDigits(str) {
    return /^\d+$/.test(str);
}

function addMessage(text, sender = "bot") {
    const div = document.createElement("div");
    div.className = `message ${sender === "bot" ? "bot-msg" : "user-msg"}`;
    div.innerHTML = text.replace(/\n/g, "<br>");
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function setQuickReplies(options = []) {
    quickReplies.innerHTML = "";
    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quick-btn";
        btn.textContent = opt.label;
        btn.onclick = () => handleUserMessage(opt.value);
        quickReplies.appendChild(btn);
    });
}

function showMenu() {
    state.step = "CHON_CHU_DE";
    addMessage(
        "Cho bạn xem các chủ đề của chúng ta nè!\n" +
        "1. Món ăn yêu thích\n" +
        "2. Chơi game đoán số\n" +
        "3. Nói về thú cưng\n" +
        "4. Tâm sự cùng Lumi\n" +
        "5. Đố vui cùng Lumi\n" +
        "6. Kết thúc\n\nBạn chọn chủ đề số mấy?"
    );
    setQuickReplies([
        { label: "1. Món ăn", value: "1" },
        { label: "2. Đoán số", value: "2" },
        { label: "3. Thú cưng", value: "3" },
        { label: "4. Tâm sự", value: "4" },
        { label: "5. Đố vui", value: "5" },
        { label: "6. Kết thúc", value: "6" }
    ]);
}

function initChat() {
    chatBox.innerHTML = "";
    userInput.disabled = false;
    chatForm.querySelector("button").disabled = false;
    state = {
        step: "NHAP_TEN",
        ten: "",
        ten_hien_thi: "",
        so_lan_ten: 0,
        tuoi: 0,
        so_lan_tuoi: 0,
        game_dap_an: 0,
        game_luot: 0,
        quiz_topic: 0,
        quiz_index: 0
    };
    setQuickReplies([]);
    addMessage("Xin chào! Mình là Chatbot Lumi để giao tiếp và chơi trò chơi!");
    addMessage("Bạn tên là gì? - Mình tên là...");
}

function handleUserMessage(rawText) {
    const text = rawText.trim();
    if (!text) return;

    addMessage(text, "user");
    userInput.value = "";
    setQuickReplies([]);

    const lower = text.toLowerCase();

    switch (state.step) {
        case "NHAP_TEN":
            if (isDigits(lower)) {
                state.so_lan_ten++;
                if (state.so_lan_ten === 1) {
                    addMessage("Bạn không được nhập tên linh tinh đâu nha, Lumi sẽ giận đó!\nLần này nhập đúng lại nha! - Tên mình là...");
                } else {
                    addMessage("Lumi giận thiệt rùi á nha!\nPhải nhập cho chuẩn nè, hông là Lumi dỗi á! - Tên mình là...");
                }
                return;
            }
            state.ten = lower;
            state.ten_hien_thi = lower.charAt(0).toUpperCase() + lower.slice(1);

            if (state.ten.length === 2) {
                addMessage("Đó là một tên ngắn nhưng thật hay!");
            } else if (state.ten === "lumi") {
                addMessage("Bạn trùng tên với Lumi nè!\nMình cũng thích tên này lắm á!");
            } else if (state.ten.length < 5) {
                addMessage("Tên bạn nghe thật hay đó!");
            } else {
                addMessage("Dài một chút thì tên lại càng hay nhỉ?");
            }

            state.step = "NHAP_TUOI";
            addMessage("Bạn bao nhiêu tuổi? Bạn nhập tuổi bằng số cho Lumi nha! - Năm nay tuổi của mình là...");
            break;

        case "NHAP_TUOI":
            if (!isDigits(text) || parseInt(text, 10) >= 120) {
                state.so_lan_tuoi++;
                if (isDigits(text) && parseInt(text, 10) >= 120) {
                    addMessage("Hông được nhập tuổi tào lao nhe! Người lớn tuổi nhất thế giới mới có 117 tuổi hoi à!\nNhập lại cho đúm nè bạn ơi!");
                } else if (state.so_lan_tuoi === 1) {
                    addMessage("Số tuổi thì không được nhập linh tinh nha!\nLần này nhập đúng lại nha!");
                } else {
                    addMessage("Lumi giận thiệt rùi á nha!\nPhải nhập cho chuẩn nè, hông là Lumi dỗi á!");
                }
                return;
            }

            const tuoiNum = parseInt(text, 10);
            if (tuoiNum <= 0) {
                addMessage("Tuổi phải lớn hơn 0, bạn nhập lại giúp Lumi nhé!");
                return;
            }

            state.tuoi = tuoiNum;
            if (state.tuoi >= 100) {
                addMessage("Bạn thiệt sự sống được hơn 100 tuổi đấy hỏ?");
            } else if (state.tuoi >= 60) {
                addMessage("Bạn cũng lớn tuổi rồi ha!");
            } else if (state.tuoi >= 22) {
                addMessage("Vậy là bạn là người trưởng thành nhỉ!");
            } else if (state.tuoi > 18) {
                addMessage("Chào bạn nhé sinh viên đại học!");
            } else {
                addMessage("Chào bạn nhé người bạn nhỏ!");
            }

            addMessage("Chúng ta sẽ chọn chủ đề bạn muốn nói nha!");
            showMenu();
            break;

        case "CHON_CHU_DE":
            if (!isDigits(text) || parseInt(text, 10) < 1 || parseInt(text, 10) > 6) {
                addMessage("Bạn phải nhập đúng chủ đề mình đã đưa ra nha (từ 1 đến 6)!");
                showMenu();
                return;
            }
            const cd = parseInt(text, 10);
            if (cd === 1) {
                state.step = "MON_AN";
                addMessage("Bạn thích ăn món gì? - Mình thích ăn món...");
            } else if (cd === 2) {
                state.step = "DOAN_SO";
                state.game_dap_an = Math.floor(Math.random() * 90) + 10;
                state.game_luot = 0;
                addMessage("Lumi đã chọn 1 số có 2 chữ số (10 - 99), bạn đoán xem là số nào nè! Bạn chỉ có 5 lượt đoán thui đó!");
            } else if (cd === 3) {
                state.step = "THU_CUNG_LOAI";
                addMessage("Bạn thích chó hay mèo hơn? Nếu thích hết thì nói 'cả hai' nhé!");
                setQuickReplies([
                    { label: "Mèo", value: "mèo" },
                    { label: "Chó", value: "chó" },
                    { label: "Cả hai", value: "cả hai" }
                ]);
            } else if (cd === 4) {
                state.step = "TAM_SU";
                addMessage("Hôm nay bạn cảm thấy thế nào? - Mình cảm thấy...");
                setQuickReplies([
                    { label: "Vui", value: "vui" },
                    { label: "Buồn", value: "buồn" },
                    { label: "Chán", value: "chán" },
                    { label: "Giận dữ", value: "giận" },
                    { label: "Bình thường", value: "bình thường" }
                ]);
            } else if (cd === 5) {
                state.step = "DO_VUI_CHU_DE";
                addMessage("Chúng ta sẽ chơi đố vui, bạn đọc kĩ câu hỏi và trả lời nha!\nChọn chủ đề bạn tự tin nhất nè!\n1. Vũ trụ\n2. Loài mèo\n3. Loài chó");
                setQuickReplies([
                    { label: "1. Vũ trụ", value: "1" },
                    { label: "2. Loài mèo", value: "2" },
                    { label: "3. Loài chó", value: "3" }
                ]);
            } else if (cd === 6) {
                addMessage("Tạm biệt bạn nha! Nhấn nút ↻ góc trên nếu muốn trò chuyện lại với Lumi nhé!");
                userInput.disabled = true;
                chatForm.querySelector("button").disabled = true;
            }
            break;

        // --- CHỦ ĐỀ 1: MÓN ĂN ---
        case "MON_AN":
            if (state.tuoi >= 60) {
                addMessage("Món ăn này nên ăn khi có thể nha!");
            } else if (state.tuoi >= 22) {
                addMessage("Mình cũng thích món " + text);
            } else if (state.tuoi > 18) {
                addMessage("Bạn có thường xuyên ăn món này không? Nếu được thì phải thưởng thức ngay đi nhé!");
            } else {
                addMessage("Món ăn này mang đậm chất tuổi thơ luôn!");
            }
            showMenu();
            break;

        // --- CHỦ ĐỀ 2: ĐOÁN SỐ ---
        case "DOAN_SO":
            if (!isDigits(text)) {
                addMessage("Bạn nhập một con số từ 10 đến 99 nha!");
                return;
            }
            const doan = parseInt(text, 10);
            state.game_luot++;

            if (doan === state.game_dap_an) {
                addMessage("Bạn đoán đúng rồi, giỏi quá!");
                showMenu();
            } else if (state.game_luot >= 5) {
                addMessage(`Bạn đoán ${doan > state.game_dap_an ? "cao" : "thấp"} quá rồi!\nBạn đã hết 5 lượt đoán rồi! Đáp án là ${state.game_dap_an}`);
                showMenu();
            } else if (doan > state.game_dap_an) {
                addMessage(`Bạn đoán cao quá rồi! (Còn ${5 - state.game_luot} lượt)`);
            } else {
                addMessage(`Bạn đoán thấp quá rồi! (Còn ${5 - state.game_luot} lượt)`);
            }
            break;

        // --- CHỦ ĐỀ 3: THÚ CƯNG ---
        case "THU_CUNG_LOAI":
            if (DATA.meo.includes(lower)) {
                addMessage("Mèo thực sự rất đáng yêu đó!\nBạn có biết sư tử cũng là một chú mèo khổng lồ không nè!");
            } else if (DATA.cho.includes(lower)) {
                addMessage("Chó là một người bạn đồng hành siêu trung thành luôn!\nLumi cũng rất muốn nuôi một chú chó Husky ở nhà nè!");
            } else if (lower === "cả hai") {
                addMessage("Dù là con vật nào thì cũng đều rất đáng yêu bạn nhỉ?\nNuôi mấy bé thú cưng này ở nhà thì sẽ ấm áp lắm đó!");
            } else {
                addMessage("Bạn nhập 'chó', 'mèo' hoặc 'cả hai' giúp Lumi nhé!");
                setQuickReplies([
                    { label: "Mèo", value: "mèo" },
                    { label: "Chó", value: "chó" },
                    { label: "Cả hai", value: "cả hai" }
                ]);
                return;
            }
            state.step = "THU_CUNG_TEN";
            addMessage("Nếu được nuôi 1 chú chó hoặc mèo, bạn sẽ đặt tên là gì? Lumi sẽ đặt là Mimi đó nha! - Mình sẽ đặt tên bé là...");
            break;

        case "THU_CUNG_TEN":
            if (lower === "mimi") {
                addMessage("Oa! Tên bạn đặt trùng với tên Lumi đặt này!");
            } else if (lower === "lumi") {
                addMessage("Bạn lại đặt tên thú cưng là Lumi à~");
            } else {
                addMessage("Nghe tên đáng yêu thế!");
            }
            showMenu();
            break;

        // --- CHỦ ĐỀ 4: TÂM SỰ ---
        case "TAM_SU":
            if (DATA.vui.includes(lower)) {
                state.step = "TAM_SU_VUI_HOI";
                addMessage(`Oa! Lumi cũng cảm thấy vui cùng ${state.ten_hien_thi} luôn ấy!\nBạn kể chuyện vui cho Lumi nha!`);
                setQuickReplies([{ label: "Có chứ", value: "có" }, { label: "Không đâu", value: "không" }]);
            } else if (DATA.buon.includes(lower)) {
                state.step = "TAM_SU_BUON_HOI";
                addMessage("Không sao đâu, Lumi sẽ ở đây lắng nghe bạn.\nBạn kể chuyện buồn cho mình được không?");
                setQuickReplies([{ label: "Có", value: "có" }, { label: "Không muốn", value: "không" }]);
            } else if (DATA.chan_nan.includes(lower)) {
                addMessage("Bạn cũng đừng chán quá nha, vẫn còn Lumi ở đây trò chuyện và chơi với bạn mà!\nBạn có biết là chơi xếp hình cũng giải trí lắm không? Chơi ngay nếu có thể bạn nhé!");
                showMenu();
            } else if (DATA.gian_du.includes(lower)) {
                addMessage("Bạn hãy nguôi giận đi nè. Mong bạn sẽ có một ngày mới tràn đầy niềm vui và không còn phiền lòng nữa nha!\nLumi muốn bạn hãy cười lên đi. Như Lumi nè, hihi! :3");
                showMenu();
            } else if (DATA.binh_thuong.includes(lower)) {
                addMessage("Mỗi ngày với Lumi đều là một ngày vui nên Lumi hy vọng bạn sẽ có những ngày đầy màu sắc, không còn tẻ nhạt nữa nhe!");
                showMenu();
            } else {
                addMessage("Lumi không rõ cảm xúc của bạn lắm, kể thêm cho Lumi nghe đi!");
                showMenu();
            }
            break;

        case "TAM_SU_VUI_HOI":
            if (DATA.dong_y.includes(lower)) {
                state.step = "TAM_SU_VUI_KE";
                addMessage("Câu chuyện của bạn là gì vậy? - Câu chuyện của mình là:");
            } else if (DATA.tu_choi.includes(lower)) {
                addMessage("Dù không kể thì Lumi cũng thấy vui theo bạn mà, không kể cũng không sao nha!");
                showMenu();
            } else {
                addMessage("Lumi sẽ nghe bạn kể lại sau nha.");
                showMenu();
            }
            break;

        case "TAM_SU_VUI_KE":
            addMessage("Nghe cũng vui vui nhỉ!");
            showMenu();
            break;

        case "TAM_SU_BUON_HOI":
            if (DATA.dong_y.includes(lower)) {
                state.step = "TAM_SU_BUON_KE";
                addMessage("Câu chuyện của bạn là gì vậy? - Câu chuyện của mình là:");
            } else if (DATA.tu_choi.includes(lower)) {
                addMessage("Bạn không muốn kể cho mình chuyện buồn của bạn cũng không sao đâu, mình hiểu mà.");
                showMenu();
            } else {
                addMessage("Lumi sẽ nghe bạn tâm sự sau nha.");
                showMenu();
            }
            break;

        case "TAM_SU_BUON_KE":
            addMessage("Không sao đâu bạn nhé, đừng buồn.");
            showMenu();
            break;

        // --- CHỦ ĐỀ 5: ĐỐ VUI ---
        case "DO_VUI_CHU_DE":
            const topicId = parseInt(text, 10);
            if (![1, 2, 3].includes(topicId)) {
                addMessage("Bạn chọn sai chủ đề rồi, lần sau chọn đúng nha!");
                showMenu();
                return;
            }
            state.quiz_topic = topicId;
            const qData = DATA.quiz[topicId];
            state.quiz_index = Math.floor(Math.random() * qData.cau_hoi.length);

            const qText = qData.cau_hoi[state.quiz_index];
            const opts = qData.lua_chon[state.quiz_index];

            state.step = "DO_VUI_TRA_LOI";
            addMessage(`Câu hỏi: ${qText}\n${opts[0]}\n${opts[1]}\n${opts[2]}\n\nBạn chọn đáp án nào?`);
            setQuickReplies([
                { label: "Đáp án A", value: "A" },
                { label: "Đáp án B", value: "B" },
                { label: "Đáp án C", value: "C" }
            ]);
            break;

        case "DO_VUI_TRA_LOI":
            const ans = text.toUpperCase();
            const correctAns = DATA.quiz[state.quiz_topic].dap_an[state.quiz_index];
            if (ans === correctAns) {
                addMessage("Chính xác! Bạn giỏi quá!");
            } else {
                addMessage("Tiếc quá, đáp án đúng là " + correctAns);
            }
            addMessage("Cảm ơn bạn đã tham gia đố vui cùng Lumi!");
            showMenu();
            break;
    }
}

chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleUserMessage(userInput.value);
});

restartBtn.addEventListener("click", initChat);

// Khởi chạy lần đầu
initChat();
