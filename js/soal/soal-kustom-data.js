/* =====================================================================
   SOAL BUATANMU SENDIRI - isi daftar di bawah, simpan, lalu deploy ulang.
   Tiap soal:
     topic       : persis salah satu dari 10 topik, mis. 'Bentuk Aljabar'
     question    : teks soal
     image       : link gambar (opsional). Boleh 'https://...' atau '/soal/gambar1.png'
     options     : 2-5 pilihan jawaban
     correct     : huruf kunci ('A', 'B', ...) ATAU teks persis salah satu pilihan
     explanation : pembahasan (opsional)
   ===================================================================== */
window.CUSTOM_QUESTIONS = [
    {
        topic: 'Bentuk Aljabar',
        question: 'Sederhanakan 4x + 3y − x + 5y.',
        image: '',
        options: ['3x + 8y', '5x + 8y', '3x + 2y', '4x + 15y'],
        correct: 'A',
        explanation: 'Kelompokkan suku sejenis: (4x − x) + (3y + 5y) = 3x + 8y.'
    }
    /* contoh dengan gambar (hapus tanda komentar dan ganti link-nya):
    ,{
        topic: 'Objek Geometri',
        question: 'Perhatikan gambar. Panjang sisi miring segitiga adalah ...',
        image: '/soal/segitiga1.png',
        options: ['8 cm', '10 cm', '12 cm', '14 cm'],
        correct: '10 cm',
        explanation: '6² + 8² = 100, sehingga sisi miring = 10 cm.'
    } */
];
