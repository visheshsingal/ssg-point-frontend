import { useState, useRef, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import { AiOutlineUser } from "react-icons/ai";
import { BsCart2, BsSearch } from "react-icons/bs";
import { RiArrowDropDownLine } from "react-icons/ri";
import { FiMenu, FiX } from "react-icons/fi";
import { useAuth } from "../../context/auth";
import { useCart } from "../../context/cart";
import debounce from "lodash.debounce";
import axios from "axios";

const SearchBar = ({ autoFocus = false }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);

  const handleSearch = async (q) => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_SERVER_URL}/api/v1/product/search/${q}`
      );
      setResults(res.data.slice(0, 6));
      setOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const debouncedSearch = debounce(handleSearch, 300);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    debouncedSearch(e.target.value);
  };

  return (
    <div className="relative w-full max-w-[280px] flex flex-col" onBlur={() => setTimeout(() => setOpen(false), 400)}>
      <form className={`bg-white border border-gray-400 w-full rounded-lg shadow-sm ${open ? "rounded-b-none" : "rounded-lg"}`}>
        <div className="flex items-center h-[36px] px-2">
          <BsSearch className="text-gray-600 text-base mr-2" />
          <input
            type="text"
            placeholder="Search..."
            autoComplete="off"
            value={query}
            onChange={handleInputChange}
            autoFocus={autoFocus}
            className="bg-transparent w-full outline-none text-[13px] md:text-[14px] placeholder-gray-500 text-gray-700 font-medium"
          />
        </div>
      </form>

      {results.length > 0 && open && (
        <ul className="absolute top-[36px] left-0 right-0 z-50 bg-white border border-gray-400 shadow-md rounded-b-lg overflow-hidden w-full">
          {results.map((p) => (
            <li key={p._id}>
              <a href={`/product/${p._id}`} className="px-3 py-2 hover:bg-gray-100 flex gap-2 items-center text-sm">
                <img src={p.images[0]?.url} alt={p.name} className="w-5 h-5 object-contain rounded border border-gray-300 bg-white" />
                <span className="text-gray-700 font-medium">{p.name.length > 35 ? `${p.name.substring(0, 35)}...` : p.name}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const Header = () => {
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setMobileSearchOpen] = useState(false);
  const headerRef = useRef(null);

  const { auth, LogOut } = useAuth();
  const [cartItems] = useCart();

  let closeTimeout;
  const toggleDropdown = () => { clearTimeout(closeTimeout); setDropdownOpen(true); };
  const closeDropdown = () => { closeTimeout = setTimeout(() => { setDropdownOpen(false); }, 200); };

  const handleLogout = () => LogOut();

  useEffect(() => {
    const handleSticky = () => {
      if (window.scrollY > 10) headerRef.current.classList.add("shadow-md");
      else headerRef.current.classList.remove("shadow-md");
    };
    window.addEventListener("scroll", handleSticky);
    return () => window.removeEventListener("scroll", handleSticky);
  }, []);

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full bg-black border-b border-gray-800 transition-shadow duration-300">
      <nav className="container mx-auto px-4 md:px-16 py-3 flex items-center justify-between">
        {/* Logo + Mobile Search Icon */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center">
            <img src="/logo-10.png" alt="logo" className="w-12 h-12 rounded-full border-2 border-gray-300 shadow-md hover:scale-105 transition-transform duration-300" />
          </Link>

          {/* Mobile Search Icon */}
          <button className="block md:hidden text-white text-xl" onClick={() => setMobileSearchOpen((prev) => !prev)}>
            <BsSearch />
          </button>
        </div>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 mx-6">
          <SearchBar />
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-3 md:gap-4">
          {auth?.user?.role !== 1 && (
            <NavLink to="/cart" className="relative text-gray-200 hover:text-white transition-colors">
              <BsCart2 className="text-2xl" />
              {cartItems?.length > 0 && <span className="absolute -top-2 -right-2 w-5 h-5 text-[11px] text-white bg-gray-700 rounded-full flex items-center justify-center">{cartItems.length}</span>}
            </NavLink>
          )}

          {auth.user ? (
            <div className="relative hidden md:flex items-center gap-2 cursor-pointer" onMouseEnter={toggleDropdown} onMouseLeave={closeDropdown}>
              <AiOutlineUser className="text-gray-200 text-2xl" />
              <span className="font-medium text-gray-100">{auth.user.name.split(" ")[0]}</span>
              <RiArrowDropDownLine className="text-gray-200 text-2xl" />

              {isDropdownOpen && (
                <div className="absolute top-10 right-0 w-44 bg-black border border-gray-700 rounded-lg shadow-lg p-3 flex flex-col gap-2">
                  <NavLink to={`${auth.user.role === 1 ? "/admin" : "/user"}/dashboard`} className="px-3 py-2 hover:bg-gray-800 rounded-md text-gray-200">Profile</NavLink>
                  {auth.user.role !== 1 && <NavLink to="/user/wishlist" className="px-3 py-2 hover:bg-gray-800 rounded-md text-gray-200">Wishlist</NavLink>}
                  <NavLink to={`${auth.user.role === 1 ? "/admin" : "/user"}/orders`} className="px-3 py-2 hover:bg-gray-800 rounded-md text-gray-200">Orders</NavLink>
                  <button onClick={handleLogout} className="px-3 py-2 hover:bg-gray-800 rounded-md text-left w-full text-gray-200">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <NavLink to="/login" className="px-4 py-2 bg-gray-200 text-black rounded-full font-medium hover:bg-white transition-colors">Sign In</NavLink>
              <NavLink to="/register" className="px-4 py-2 bg-gray-200 text-black rounded-full font-medium hover:bg-white transition-colors">Sign Up</NavLink>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button className="md:hidden text-2xl text-gray-200" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile Search Inline */}
      {isMobileSearchOpen && (
        <div className="md:hidden px-4 pb-3">
          <SearchBar autoFocus />
        </div>
      )}

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-black border-t border-gray-800 shadow-inner">
          <div className="flex flex-col gap-2 px-4 py-4">
            <NavLink to="/" className="px-4 py-2 bg-gray-200 text-black rounded-full text-center font-medium hover:bg-white transition-colors" onClick={() => setMobileMenuOpen(false)}>Home</NavLink>
            {!auth.user && <>
              <NavLink to="/login" className="px-4 py-2 bg-gray-200 text-black rounded-full text-center font-medium hover:bg-white transition-colors" onClick={() => setMobileMenuOpen(false)}>Sign In</NavLink>
              <NavLink to="/register" className="px-4 py-2 bg-gray-200 text-black rounded-full text-center font-medium hover:bg-white transition-colors" onClick={() => setMobileMenuOpen(false)}>Sign Up</NavLink>
            </>}
            {auth.user && <>
              <NavLink to={`${auth.user.role === 1 ? "/admin" : "/user"}/dashboard`} className="px-4 py-2 hover:bg-gray-800 rounded-md text-gray-200" onClick={() => setMobileMenuOpen(false)}>Profile</NavLink>
              {auth.user.role !== 1 && <NavLink to="/user/wishlist" className="px-4 py-2 hover:bg-gray-800 rounded-md text-gray-200" onClick={() => setMobileMenuOpen(false)}>Wishlist</NavLink>}
              <NavLink to={`${auth.user.role === 1 ? "/admin" : "/user"}/orders`} className="px-4 py-2 hover:bg-gray-800 rounded-md text-gray-200" onClick={() => setMobileMenuOpen(false)}>Orders</NavLink>
              <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="px-4 py-2 hover:bg-gray-800 rounded-md text-left text-gray-200">Logout</button>
            </>}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
