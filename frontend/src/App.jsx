import { useState } from 'react'
import './index.css' 
import { useEffect } from 'react';
import AppRouter from './app/routes';
import { BrowserRouter} from "react-router-dom";
// function App() {
//   const [data, setData] = useState([]);

//   useEffect(() => {
//     fetch("http://127.0.0.1:8000/api/chart?chart=investasi_per_tahun")
//       .then(res => res.json())
//       .then(json => {
//         console.log("DATA DARI API:", json);
//         setData(json);
//       })
//       .catch(err => console.error(err));
//   }, []);
//   const [data2, setData2] = useState([]);

//   useEffect(() => {
//     fetch("http://127.0.0.1:8000/api/chart?chart=investasi_modal")
//       .then(res => res.json())
//       .then(json => {
//         console.log("DATA DARI API:", json);
//         setData(json);
//       })
//       .catch(err => console.error(err));
//   }, []);
//   const [data3, setData3] = useState([]);

//   useEffect(() => {
//     fetch("http://127.0.0.1:8000/api/chart?chart=investasi_sektor")
//       .then(res => res.json())
//       .then(json => {
//         console.log("DATA DARI API:", json);
//         setData(json);
//       })
//       .catch(err => console.error(err));
//   }, []);

//   return (
//     <div className="p-6">
//       <h1>Test Fetch</h1>
//       <pre>{JSON.stringify(data, null, 2)}</pre>
//       <pre>{JSON.stringify(data2, null, 2)}</pre>
//       <pre>{JSON.stringify(data3, null, 2)}</pre>
//     </div>
//   );
// }

// export default App
// import { BrowserRouter} from "react-router-dom";

function App() {
  return (
    <BrowserRouter> 
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
// function App() {
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-100">
//       <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm text-center">
//         <h2 className="text-2xl font-bold text-gray-800">Tailwind Card</h2>
//         <p className="text-gray-600 mt-3">
//           This is a simple card layout built with Tailwind CSS.
//         </p>
//         <button className="bg-blue-500 text-white font-bold py-2 px-4 rounded mt-4">
//           Learn More
//         </button>
//       </div>
//     </div>
//   );
// }

// export default App;




