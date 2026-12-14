import { useEffect, useState } from "react";
import "./App.css";

// หน่วง 500 มิลลิวินาที ตามเทคนิค debounce ในบทความ
// ถ้าผู้ใช้ยังพิมพ์อยู่ จะไม่ยิง request ถี่ ๆ ไปที่เซิร์ฟเวอร์
const SEARCH_DELAY = 500;

function App() {
  // คำที่ผู้ใช้พิมพ์ในช่องค้นหา เริ่มต้นเป็นค่าว่าง
  const [searchText, setSearchText] = useState("");
  // รายชื่อหนังสือที่ได้จากเซิร์ฟเวอร์ เริ่มต้นเป็นลิสต์ว่าง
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
      // เซิร์ฟเวอร์นี้คือ Open Library ใช้แทน Google Books ที่โควต้าเต็มอยู่
      // q คือคำที่ผู้ใช้พิมพ์, limit=10 คือขอมาแค่ 10 เล่ม
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(
        searchText
      )}&limit=10`;

      try {
        const response = await fetch(url);
        const data = await response.json();

        if (ignore) {
          return;
        }

        // ถ้าเซิร์ฟเวอร์ตอบว่าพลาด จะไม่มีรายชื่อหนังสือกลับมา
        if (!response.ok) {
          setBooks([]);
          setErrorMessage("ค้นหาไม่สำเร็จในตอนนี้ ลองใหม่อีกครั้ง");
          return;
        }

        // รายชื่อหนังสืออยู่ใน data.docs แต่ละเล่มมี title กับ key
        setErrorMessage("");
        setBooks(data.docs ?? []);
      } catch {
        if (!ignore) {
          setBooks([]);
          setErrorMessage("ค้นหาไม่สำเร็จในตอนนี้ ลองใหม่อีกครั้ง");
        }
      }
    };

    // ตั้งเวลารอ ถ้ามีการพิมพ์อักษรใหม่ก่อนครบเวลา ตัว cleanup ด้านล่างจะยกเลิก timer นี้
    const timer = setTimeout(() => {
      findBooks();
    }, SEARCH_DELAY);

    // ยกเลิก timer ที่ยังไม่ยิง และทิ้งผลของ request เก่า
    return () => {
      clearTimeout(timer);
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
          <li key={book.key}>{book.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
