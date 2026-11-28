/* =====================================================================
           KONFIGURASI FIREBASE  (WAJIB DIISI agar forum chat & papan skor online)
           1. Buat project di https://console.firebase.google.com
           2. Authentication > Sign-in method > aktifkan "Google"
              dan tambahkan domain situsmu di "Authorized domains"
           3. Firestore Database > buat database
           4. Project settings > Your apps > Web app > salin firebaseConfig ke bawah
           Contoh Firestore Rules minimal:
             rules_version = '2';
             service cloud.firestore { match /databases/{db}/documents {
               match /forum_messages/{id} { allow read: if request.auth != null;
                 allow create: if request.auth != null;
                 allow update: if request.auth != null;
                 allow delete: if request.auth != null && resource.data.uid == request.auth.uid; }
               match /forum_members/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
               match /leaderboard/{uid} { allow read: if true;
                 allow create, update: if request.auth != null; }
               match /feedback/{id} { allow read: if true; allow create, update: if request.auth != null;
                 allow delete: if request.auth != null && resource.data.uid == request.auth.uid; }
               (tambahan untuk Duel Soal: kehadiran online dan tantangan)
               match /presence/{uid} { allow read: if request.auth != null;
                 allow write: if request.auth != null && request.auth.uid == uid; }
               match /duels/{id} { allow read: if request.auth != null;
                 allow create: if request.auth != null && request.auth.uid in request.resource.data.players;
                 allow update, delete: if request.auth != null && request.auth.uid in resource.data.players; } } }
           Selama masih "ISI_...", aplikasi berjalan dalam MODE DEMO (data hanya di browser ini).
           ===================================================================== */
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDKxPQ8UUsjNDUQN3cVwoh3RG1VYzD9_zE",
    authDomain: "gealdo.firebaseapp.com",
    projectId: "gealdo",
    storageBucket: "gealdo.firebasestorage.app",
    messagingSenderId: "739571043613",
    appId: "1:739571043613:web:ec98df81325d47b11625f4",
    measurementId: "G-X412XKBCNQ"
};

/* Pilih backend: 'firebase' (aktif sekarang) atau 'pocketbase' (rencana). Kode PocketBase sudah tersedia di makePocketBase().
   Untuk pindah: isi PB_URL, tambahkan alamatnya ke connect-src pada CSP, lalu ganti BACKEND menjadi 'pocketbase'. */
const BACKEND = 'firebase';
const PB_URL = "ISI_ALAMAT_POCKETBASE";
const FB_CONFIGURED = BACKEND === 'pocketbase' ? !String(PB_URL).startsWith('ISI_') : !String(FIREBASE_CONFIG.apiKey).startsWith('ISI_');
