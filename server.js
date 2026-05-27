const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Endpoint tempat Frontend meminta analisis AI
app.post('/api/analyze', async (req, res) => {
    const { text, type } = req.body;
    
    // Ambil API Key dari Environment Variable Cloud Run nanti
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY; 

    if (!GEMINI_API_KEY) {
        return res.status(500).json({ error: "API Key belum diset di server." });
    }

    try {
        // Tembak langsung ke Google Gemini API dari server (Aman!)
        // Ambil teks dari inputan user di web lu (ganti 'isi-inputan' sesuai ID HTML lu)
const textInput = document.getElementById('isi-inputan').value; 

try {
    // Jalur baru: nembak ke server.js kita sendiri, bukan ke Google langsung
    const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: textInput,
            type: 'teks'
        })
    });

    const data = await response.json();

    if (data.result) {
        // TAMPILKAN HASILNYA KE LAYAR WEB LU
        // (Ganti 'kotak-hasil' sesuai dengan ID tempat nampilin teks di HTML lu)
        document.getElementById('kotak-hasil').innerText = data.result;
    } else {
        alert("Error: " + data.error);
    }
} catch (error) {
    console.error("Gagal konek ke server:", error);
}
        
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `Lakukan analisis forensik digital pada konten ${type} berikut, tentukan apakah ini buatan AI atau Manusia asli, berikan persentase beserta alasannya yang masuk akal: ${text}` }] }]
            })
        });

        const data = await response.json();
        
        if (data.candidates && data.candidates[0].content.parts[0].text) {
            res.json({ result: data.candidates[0].content.parts[0].text });
        } else {
            res.status(400).json({ error: "Gagal mendapatkan respons valid dari Gemini." });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Jalankan server di port 8080 (Standar Cloud Run)
app.listen(PORT, () => {
    console.log(`Server jalan di port ${PORT}`);
});