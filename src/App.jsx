import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // คำที่ผู้ใช้พิมพ์ในช่องค้นหา เริ่มต้นเป็นค่าว่าง
  const [searchText, setSearchText] = useState("");
  // รายชื่อหนังสือที่ได้จาก Google เริ่มต้นเป็นลิสต์ว่าง
  const [books, setBooks] = useState([]);
  // ข้อความเมื่อเรียกเซิร์ฟเวอร์ไม่สำเร็จ จะโชว์ก็ต่อเมื่อมีปัญหา
  const [errorMessage, setErrorMessage] = useState("");

  // ทำงานใหม่ทุกครั้งที่ searchText เปลี่ยน
  useEffect(() => {
    // ยังไม่ได้พิมพ์อะไร ไม่ต้องเรียกเซิร์ฟเวอร์ และเคลียร์ผลเก่าออก
    if (searchText.trim() === "") {
      setBooks([]);
      setErrorMessage("");
      return;
    }

    // ถ้าผู้ใช้พิมพ์คำใหม่ก่อนคำเก่าโหลดเสร็จ จะไม่ให้ผลเก่ามาทับผลใหม่
    let ignore = false;

    const findBooks = async () => {
      // ใส่คำค้นหาลงใน q ตาม endpoint ของโจทย์
      // encodeURIComponent แปลงช่องว่างและอักขระพิเศษให้เป็น URL ที่ถูกต้อง
      const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
        searchText
      )}`;

      try {
        const response = await fetch(url);
        const data = await response.json();

        if (ignore) {
          return;
        }

        // ถ้าเซิร์ฟเวอร์ตอบว่าพลาด จะไม่มีรายชื่อหนังสือกลับมา
        if (!response.ok || data.error) {
          setBooks([]);
          setErrorMessage("ค้นหาไม่สำเร็จในตอนนี้ ลองใหม่อีกครั้ง");
          return;
        }

        // ชื่อหนังสืออยู่ใน data.items ถ้าไม่เจอเล่มไหนให้เป็นลิสต์ว่าง
        setErrorMessage("");
        setBooks(data.items ?? []);
      } catch {
        if (!ignore) {
          setBooks([]);
          setErrorMessage("ค้นหาไม่สำเร็จในตอนนี้ ลองใหม่อีกครั้ง");
        }
      }
    };

    findBooks();

    // ฟังก์ชันนี้รันก่อนรอบถัดไป หรือตอนคอมโพเนนต์ถูกเอาออก
    return () => {
      ignore = true;
    };
  }, [searchText]);

  return (
    <div className="App">
      <h1>Find a Book</h1>

      {/* ช่องให้ผู้ใช้พิมพ์คำที่อยากค้น */}
      <input
        type="text"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />

      {/* แสดงชื่อหนังสือเป็นลิสต์ อยู่ใต้ช่องค้นหา */}
      {errorMessage ? <p>{errorMessage}</p> : null}
      <ul>
        {books.map((book) => (
          <li key={book.id}>{book.volumeInfo.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
