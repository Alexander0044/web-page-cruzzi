import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
        import { getDatabase, ref, push, onChildAdded, onValue, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

        // ⚠️ REEMPLAZA CON TU CONFIGURACIÓN DE FIREBASE
        const firebaseConfig = {
            apiKey: "AIzaSyD87tekJmnTuspyyt4ViN4VbvmP-G9xHf8",
            authDomain: "chat-cruz-cafune.firebaseapp.com",
            databaseURL: "https://chat-cruz-cafune-default-rtdb.europe-west1.firebasedatabase.app",
            projectId: "chat-cruz-cafune",
            storageBucket: "chat-cruz-cafune.firebasestorage.app",
            messagingSenderId: "211745068442",
            appId: "1:211745068442:web:12eae3fc090ab4870ad623",
            measurementId: "G-EW1WTMSY5V"
        };

        // Inicializar Firebase
        const app = initializeApp(firebaseConfig);
        const db = getDatabase(app);
        const messagesRef = ref(db, 'messages');
        const onlineRef = ref(db, 'online');

        // Elementos DOM
        const chatButton = document.getElementById('chatButton');
        const chatWidget = document.getElementById('chatWidget');
        const chatClose = document.getElementById('chatClose');
        const chatMessages = document.getElementById('chatMessages');
        const messageInput = document.getElementById('messageInput');
        const usernameInput = document.getElementById('usernameInput');
        const sendButton = document.getElementById('sendButton');
        const onlineCount = document.getElementById('onlineCount');
        const chatBadge = document.getElementById('chatBadge');

        let unreadMessages = 0;
        let isOpen = false;

        // Toggle chat
        chatButton.addEventListener('click', () => {
            isOpen = !isOpen;
            chatWidget.classList.toggle('active');
            chatButton.classList.toggle('active');

            if (isOpen) {
                unreadMessages = 0;
                chatBadge.style.display = 'none';
                messageInput.focus();
            }
        });

        chatClose.addEventListener('click', () => {
            isOpen = false;
            chatWidget.classList.remove('active');
            chatButton.classList.remove('active');
        });

        // Cargar nombre guardado
        const savedUsername = localStorage.getItem('chatUsername');
        if (savedUsername) {
            usernameInput.value = savedUsername;
        }

        // Formatear tiempo
        function formatTime(timestamp) {
            const date = new Date(timestamp);
            return date.toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        // Crear elemento de mensaje
        function createMessageElement(data) {
            const messageDiv = document.createElement('div');
            const savedUsername = localStorage.getItem('chatUsername');
            const isOwn = data.username === savedUsername;

            messageDiv.className = `message ${isOwn ? 'own' : 'other'}`;

            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-username">${data.username}</div>
                    <div>${data.text}</div>
                    <div class="message-time">${formatTime(data.timestamp)}</div>
                </div>
            `;

            return messageDiv;
        }

        // Enviar mensaje
        function sendMessage() {
            const username = usernameInput.value.trim();
            const message = messageInput.value.trim();

            if (username === '' || message === '') {
                alert('Por favor, ingresa tu nombre y un mensaje');
                return;
            }

            localStorage.setItem('chatUsername', username);

            push(messagesRef, {
                username: username,
                text: message,
                timestamp: Date.now()
            });

            messageInput.value = '';
        }

        // Event listeners
        sendButton.addEventListener('click', sendMessage);
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        // Escuchar mensajes
        onChildAdded(messagesRef, (snapshot) => {
            const data = snapshot.val();
            const messageElement = createMessageElement(data);
            chatMessages.appendChild(messageElement);
            chatMessages.scrollTop = chatMessages.scrollHeight;

            // Actualizar badge si el chat está cerrado
            if (!isOpen) {
                unreadMessages++;
                chatBadge.textContent = unreadMessages;
                chatBadge.style.display = 'flex';
            }
        });

        // Usuarios online
        const userRef = push(onlineRef);
        userRef.set(true);
        userRef.onDisconnect().remove();

        onValue(onlineRef, (snapshot) => {
            onlineCount.textContent = snapshot.numChildren();
        });