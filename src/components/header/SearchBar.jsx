import { BsSearch } from "react-icons/bs";
import debounce from "lodash.debounce";
import { useState } from "react";
import axios from "axios";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false); // toggle for mobile search

  const handleSearch = async (q) => {
    try {
      const products = await axios.get(
        `${import.meta.env.VITE_SERVER_URL}/api/v1/product/search/${q}`
      );
      setResults(products.data.slice(0, 6));
      setOpen(true);
    } catch (error) {
      console.error("Error searching:", error);
    }
  };

  const debouncedSearch = debounce(handleSearch, 300);

  const handleInputChange = (e) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    debouncedSearch(newQuery);
  };

  return (
    <div className="relative flex items-center">
      {/* ===== MOBILE ICON (LEFT OF LOGO) ===== */}
      <button
        className="block md:hidden p-2 bg-[#ffffff] rounded-full text-white hover:text-gray-200 shadow"
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        <BsSearch className="text-lg text-white" />
      </button>

      {/* ===== DESKTOP SEARCH ===== */}
      <div
        className="hidden md:flex relative flex-col items-start w-full max-w-[280px]"
        onBlur={() => setTimeout(() => setOpen(false), 400)}
      >
        <form
          className={`bg-white border border-gray-400 w-full rounded-lg shadow-sm 
          ${open ? "rounded-b-none" : "rounded-lg"} transition-all`}
        >
          <div className="flex items-center h-[36px]">
            <button type="submit" className="px-2">
              <BsSearch className="text-gray-600 text-base" />
            </button>
            <input
              type="text"
              placeholder="Search..."
              autoComplete="off"
              className="bg-transparent w-full border-none outline-none text-[13px] md:text-[14px] p-1 placeholder-gray-500 text-gray-700 font-medium"
              onChange={handleInputChange}
              value={query}
            />
          </div>
        </form>

        {results.length > 0 && open && (
          <ul className="absolute top-[36px] left-0 right-0 z-50 bg-white border border-gray-400 shadow-md rounded-b-lg overflow-hidden w-full">
            {results.map((product) => (
              <li key={product?._id}>
                <a
                  href={`/product/${product._id}`}
                  className="px-3 py-2 hover:bg-gray-100 flex gap-2 items-center transition-colors text-sm"
                >
                  <img
                    src={product?.images[0]?.url}
                    alt={product?.name}
                    className="w-5 h-5 object-contain rounded border border-gray-300 bg-white"
                  />
                  <span className="text-gray-700 font-medium">
                    {product?.name?.length > 35
                      ? `${product?.name.substring(0, 35)}...`
                      : product?.name}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ===== MOBILE DROPDOWN SEARCH ===== */}
      {mobileOpen && (
        <div
          className="absolute top-12 left-0 right-0 mt-2 bg-white border border-gray-400 rounded-lg shadow-md p-2 md:hidden z-50"
          onBlur={() => setTimeout(() => setOpen(false), 400)}
        >
          <form
            className={`bg-white border border-gray-400 w-full rounded-lg shadow-sm 
              ${open ? "rounded-b-none" : "rounded-lg"} transition-all`}
          >
            <div className="flex items-center h-[36px]">
              <button type="submit" className="px-2">
                <BsSearch className="text-gray-600 text-base" />
              </button>
              <input
                type="text"
                placeholder="Search..."
                autoComplete="off"
                className="bg-transparent w-full border-none outline-none text-[13px] p-1 placeholder-gray-500 text-gray-700 font-medium"
                onChange={handleInputChange}
                value={query}
                autoFocus
              />
            </div>
          </form>

          {results.length > 0 && open && (
            <ul className="absolute top-[44px] left-0 right-0 bg-white border border-gray-400 shadow-md rounded-b-lg overflow-hidden w-full">
              {results.map((product) => (
                <li key={product?._id}>
                  <a
                    href={`/product/${product._id}`}
                    className="px-3 py-2 hover:bg-gray-100 flex gap-2 items-center transition-colors text-sm"
                  >
                    <img
                      src={product?.images[0]?.url}
                      alt={product?.name}
                      className="w-5 h-5 object-contain rounded border border-gray-300 bg-white"
                    />
                    <span className="text-gray-700 font-medium">
                      {product?.name?.length > 35
                        ? `${product?.name.substring(0, 35)}...`
                        : product?.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
