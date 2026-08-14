(function () {
    "use strict";

    console.log("🚀 AI Chat Pro started");

    function init() {

        const chatBox = document.getElementById("chatBox");
        const userInput = document.getElementById("userInput");
        const sendBtn = document.getElementById("sendBtn");
        const clearBtn = document.getElementById("clearBtn");
        const themeBtn = document.getElementById("themeBtn");

        // Required elements check
        if (!chatBox || !userInput || !sendBtn) {
            console.error(
                "❌ chatBox, userInput या sendBtn नहीं मिला।"
            );
            return;
        }

        // =========================
        // GEMINI SETTINGS
        // =========================

        const API_KEY = "";
        const MODEL = "gemini-3.6-flash";


        // =========================
        // ADD MESSAGE
        // =========================

        function addMessage(text, type) {

            const div = document.createElement("div");

            div.className =
                type === "user"
                    ? "user-message"
                    : "ai-message";

            if (
                type === "ai" &&
                typeof marked !== "undefined"
            ) {
                div.innerHTML = marked.parse(text);
            } else {
                div.textContent = text;
            }

            chatBox.appendChild(div);
            chatBox.scrollTop = chatBox.scrollHeight;

            if (typeof hljs !== "undefined") {
                div.querySelectorAll("pre code").forEach(
                    function (block) {
                        hljs.highlightElement(block);
                    }
                );
            }

            if (type === "ai") {
                speakText(text);
            }
        }


        // =========================
        // AI VOICE REPLY
        // =========================

        function speakText(text) {

            if (!("speechSynthesis" in window)) {
                return;
            }

            window.speechSynthesis.cancel();

            const speech =
                new SpeechSynthesisUtterance(text);

            speech.lang = "hi-IN";
            speech.rate = 1;
            speech.pitch = 1;
            speech.volume = 1;

            window.speechSynthesis.speak(speech);
        }


        // =========================
        // GEMINI REQUEST
        // =========================

        async function askGemini(question) {

            if (!API_KEY.trim()) {
                throw new Error(
                    "script.js में अपनी Gemini API key डालें।"
                );
            }

            const url =
                "https://generativelanguage.googleapis.com/" +
                "v1beta/models/" +
                MODEL +
                ":generateContent?key=" +
                encodeURIComponent(API_KEY);

            const response = await fetch(url, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    contents: [
                        {
                            role: "user",
                            parts: [
                                {
                                    text: question
                                }
                            ]
                        }
                    ]
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.error?.message ||
                    "Gemini API Error"
                );
            }

            const parts =
                data?.candidates?.[0]
                    ?.content?.parts || [];

            const answer = parts
                .map(function (part) {
                    return part.text || "";
                })
                .join("")
                .trim();

            if (!answer) {
                throw new Error(
                    "AI ने कोई जवाब नहीं दिया।"
                );
            }

            return answer;
        }        // =========================
        // SEND MESSAGE
        // =========================

        async function sendMessage() {

            const question =
                userInput.value.trim();

            if (!question) {
                return;
            }

            addMessage(question, "user");

            userInput.value = "";

            sendBtn.disabled = true;
            sendBtn.textContent = "Thinking...";


            const typing =
                document.createElement("div");

            typing.className = "ai-message";
            typing.textContent = "🤖 AI is typing...";

            chatBox.appendChild(typing);

            chatBox.scrollTop =
                chatBox.scrollHeight;


            try {

                const answer =
                    await askGemini(question);

                if (typing.parentNode) {
                    typing.remove();
                }

                addMessage(answer, "ai");

            } catch (error) {

                if (typing.parentNode) {
                    typing.remove();
                }

                console.error(
                    "Gemini Error:",
                    error
                );

                addMessage(
                    "❌ " + error.message,
                    "ai"
                );

            } finally {

                sendBtn.disabled = false;
                sendBtn.textContent = "Send";

                userInput.focus();
            }
        }


        // =========================
        // SEND BUTTON
        // =========================

        sendBtn.addEventListener(
            "click",
            sendMessage
        );


        // =========================
        // ENTER KEY
        // =========================

        userInput.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey
                ) {

                    event.preventDefault();

                    sendMessage();
                }
            }
        );


        // =========================
        // CLEAR CHAT
        // =========================

        if (clearBtn) {

            clearBtn.addEventListener(
                "click",
                function () {

                    chatBox.innerHTML = "";

                    if (
                        "speechSynthesis" in window
                    ) {
                        window.speechSynthesis.cancel();
                    }
                }
            );
        }


        // =========================
        // DARK MODE
        // =========================

        if (themeBtn) {

            themeBtn.addEventListener(
                "click",
                function () {

                    document.body.classList.toggle(
                        "dark-mode"
                    );

                    if (
                        document.body.classList.contains(
                            "dark-mode"
                        )
                    ) {

                        themeBtn.textContent = "☀️";

                        localStorage.setItem(
                            "darkMode",
                            "true"
                        );

                    } else {

                        themeBtn.textContent = "🌙";

                        localStorage.setItem(
                            "darkMode",
                            "false"
                        );
                    }
                }
            );


            if (
                localStorage.getItem(
                    "darkMode"
                ) === "true"
            ) {

                document.body.classList.add(
                    "dark-mode"
                );

                themeBtn.textContent = "☀️";
            }
        }        // =========================
        // 🎤 ONE MICROPHONE BUTTON
        // =========================

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;


        if (SpeechRecognition) {

            const micBtn =
                document.createElement("button");

            micBtn.type = "button";
            micBtn.textContent = "🎤";
            micBtn.title = "बोलकर सवाल पूछें";


            // केवल एक microphone button
            const oldMic =
                document.getElementById("micBtn");

            if (oldMic) {
                oldMic.remove();
            }


            // Send button के ठीक पहले लगाएं
            sendBtn.parentNode.insertBefore(
                micBtn,
                sendBtn
            );


            const recognition =
                new SpeechRecognition();

            recognition.lang = "hi-IN";
            recognition.continuous = false;
            recognition.interimResults = false;


            let listening = false;


            // Microphone click
            micBtn.addEventListener(
                "click",
                function () {

                    if (listening) {

                        recognition.stop();

                        return;
                    }


                    try {

                        recognition.start();

                    } catch (error) {

                        console.log(
                            "Microphone:",
                            error
                        );
                    }
                }
            );


            // Listening शुरू
            recognition.onstart =
                function () {

                    listening = true;

                    micBtn.textContent = "🔴";

                    console.log(
                        "🎤 Listening..."
                    );
                };


            // आवाज़ को text में बदलना
            recognition.onresult =
                function (event) {

                    const text =
                        event.results[0][0]
                            .transcript;

                    if (text) {

                        userInput.value =
                            text;
                    }
                };


            // Listening खत्म
            recognition.onend =
                function () {

                    listening = false;

                    micBtn.textContent = "🎤";
                };


            // Microphone error
            recognition.onerror =
                function (event) {

                    listening = false;

                    micBtn.textContent = "🎤";

                    console.error(
                        "Voice error:",
                        event.error
                    );


                    if (
                        event.error ===
                        "not-allowed"
                    ) {

                        alert(
                            "Microphone permission Allow करें।"
                        );
                    }
                };


            console.log(
                "✅ One microphone ready"
            );

        } else {

            console.log(
                "⚠️ Voice recognition इस browser में उपलब्ध नहीं है।"
            );
        }


        // =========================
        // APP READY
        // =========================

        console.log(
            "🔊 Voice reply ready"
        );

        console.log(
            "✅ AI Chat Pro ready"
        );

    }


    // =========================
    // START AFTER HTML LOADS
    // =========================

    if (
        document.readyState ===
        "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            init
        );

    } else {

        init();
    }

})();