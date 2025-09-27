/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import { Link, useNavigate, useParams } from "react-router-dom";
import Slider from "react-slick";
import { NextBtn, PreviousBtn } from "../../pages/Home/Banner/Banner.jsx";
import ProductSlider from "../../pages/Home/ProductsListing/ProductSlider.jsx";
import Spinner from "../../components/Spinner";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import StarIcon from "@mui/icons-material/Star";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import CachedIcon from "@mui/icons-material/Cached";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShareIcon from "@mui/icons-material/Share";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Rating from "@mui/material/Rating";
import TextField from "@mui/material/TextField";
import { getDeliveryDate, getDiscount } from "../../utils/functions";
import MinCategory from "../../components/MinCategory";
import axios from "axios";
import { useAuth } from "../../context/auth";
import { fashionProducts } from "../../utils/fashion";
import { electronicProducts } from "../../utils/electronics";
import ScrollToTopOnRouteChange from "../../utils/ScrollToTopOnRouteChange";
import { useCart } from "../../context/cart.jsx";
import SeoData from "../../SEO/SeoData";
import "react-toastify/dist/ReactToastify.css";
import RatingReviews from "./RatingReviews.jsx";

const ProductDetails = () => {
    const navigate = useNavigate();
    const { auth, isAdmin, isContextLoading } = useAuth();
    const [cartItems, setCartItems, addItems] = useCart();
    const [open, setOpen] = useState(false);
    const [viewAll, setViewAll] = useState(false);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState({});

    const settings = {
        autoplay: true,
        autoplaySpeed: 3000,
        dots: true,
        infinite: true,
        speed: 600,
        slidesToShow: 1,
        slidesToScroll: 1,
        prevArrow: <PreviousBtn />,
        nextArrow: <NextBtn />,
    };

    const { productId } = useParams();

    const reviewSubmitHandler = async () => {
        if (!auth?.token) {
            toast.error("Please login!", { className: "custom-toast" });
            return;
        }
        if (rating === 0 || !comment.trim()) {
            toast.error("Empty Review", { className: "custom-toast" });
            return;
        }

        const formData = new FormData();
        formData.set("rating", rating);
        formData.set("comment", comment);
        formData.set("productId", productId);

        try {
            const { data } = await axios.post(
                `${import.meta.env.VITE_SERVER_URL}/api/v1/user/rating-review`,
                formData,
                { headers: { Authorization: auth.token } }
            );

            if (data.success) {
                toast.success("Review submitted!", { className: "custom-toast" });
            } else {
                toast.error(data.message || "Failed to submit review", { className: "custom-toast" });
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Error submitting review",
                { className: "custom-toast" }
            );
        }

        setOpen(false);
    };

    const addToCartHandler = () => {
        if (!auth?.token) {
            toast.error("Please login!", { className: "custom-toast" });
            return;
        }
        const item = {
            productId: product._id,
            name: product.name,
            stock: product.stock,
            image: product.images[0].url,
            brandName: product.brand.name,
            price: product.price,
            discountPrice: product.discountPrice,
            seller: product.seller,
        };
        addItems(item, 1);
    };

    const handleDialogClose = () => {
        if (!auth?.token) {
            toast.error("Please login!", { className: "custom-toast" });
            return;
        }
        setOpen(!open);
    };

    const itemInCart = cartItems.some((item) => item.productId === productId);

    const goToCart = () => {
        navigate("/cart");
    };

    const buyNow = () => {
        if (!auth?.token) {
            toast.error("Please login!", { className: "custom-toast" });
            return;
        }
        addToCartHandler();
        navigate("/cart");
    };

    useEffect(() => {
        const fetchWishlistItems = async () => {
            try {
                const res = await axios.get(
                    `${import.meta.env.VITE_SERVER_URL}/api/v1/user/wishlist`,
                    {
                        headers: {
                            Authorization: auth.token,
                        },
                    }
                );
                setWishlistItems(res.data.wishlistItems);
            } catch (error) {
                console.error("Error fetching wishlist items:", error);
            }
        };
        auth.token && !isAdmin && fetchWishlistItems();
    }, [isContextLoading, auth.token, isAdmin]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await axios.get(
                    `${import.meta.env.VITE_SERVER_URL}/api/v1/product/${productId}`
                );
                res.status === 201 && setProduct(res.data.product);
                setLoading(false);
            } catch (error) {
                console.error("Error:", error);
                setLoading(false);
                error.response?.status === 404 &&
                    toast.error("Product Not Found!", { className: "custom-toast" });
                error.response?.status === 500 &&
                    toast.error(
                        "Something went wrong! Please try after sometime.",
                        { className: "custom-toast" }
                    );
            }
        };
        fetchProduct();
    }, [productId]);

    let itemInWishlist = wishlistItems?.find((id) => id === productId);

    const updateWishlistUI = (add) => {
        setWishlistItems((prev) =>
            add
                ? [...prev, product._id]
                : prev.filter((item) => item !== product._id)
        );
    };

    const addToWishlistHandler = async () => {
        if (!auth?.token) {
            toast.error("Please login!", { className: "custom-toast" });
            return;
        }
        let type = itemInWishlist ? "remove" : "add";
        try {
            updateWishlistUI(type === "add");
            const res = await axios.post(
                `${import.meta.env.VITE_SERVER_URL}/api/v1/user/update-wishlist`,
                {
                    productId: productId,
                    type,
                },
                {
                    headers: {
                        Authorization: auth.token,
                    },
                }
            );
            res.status === 201 &&
                toast.success(
                    type === "add"
                        ? "Product Added To Wishlist"
                        : "Product Removed From Wishlist",
                    { className: "custom-toast" }
                );
        } catch (error) {
            console.log(error);
            updateWishlistUI(type !== "add");
            toast.error("Something went wrong!", { className: "custom-toast" });
        }
    };

    const handleShareProduct = async () => {
        const shareUrl = `${window.location.origin}/product/${productId}`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: product?.name,
                    url: shareUrl,
                });
            } catch (err) {
                // Handle silently
            }
        } else {
            try {
                await navigator.clipboard.writeText(shareUrl);
                toast.success("Product link copied!", { className: "custom-toast" });
            } catch (err) {
                // Handle silently
            }
        }
    };

    return (
        <>
            <ToastContainer
                position="top-center"
                autoClose={3000}
                hideProgressBar
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
            {loading ? (
                <Spinner />
            ) : (
                <>
                    <SeoData title={product?.name} />
                    <ScrollToTopOnRouteChange />
                    <MinCategory />
                    <main className="min-w-[320px] w-full pt-8 pb-12 bg-[#F5F7FA] min-h-screen text-[#333333] font-sans">
                        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 px-4 sm:px-6 lg:px-8">
                            {/* Image Section */}
                            <div className="w-full lg:w-[45%] lg:sticky top-24 lg:h-[calc(100vh-96px)]">
                                <div className="flex flex-col gap-6 bg-white rounded-2xl p-6 shadow-[0_12px_32px_rgba(31,41,55,0.15)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(84,177,206,0.3)]">
                                    <div className="relative group w-full lg:max-w-[500px] mx-auto">
                                        <div className="relative bg-white rounded-xl overflow-hidden">
                                            <Slider {...settings}>
                                                {product?.images.length > 1 ? (
                                                    product?.images?.map(
                                                        (item, i) => (
                                                            <img
                                                                draggable="false"
                                                                className="w-full h-80 lg:h-96 object-contain rounded-lg transition-transform duration-500 group-hover:scale-105"
                                                                src={item.url}
                                                                alt={product.name}
                                                                key={i}
                                                            />
                                                        )
                                                    )
                                                ) : (
                                                    <img
                                                        draggable="false"
                                                        className="w-full h-80 lg:h-96 object-contain rounded-lg transition-transform duration-500 group-hover:scale-105"
                                                        src={product?.images[0]?.url}
                                                        alt={product?.name}
                                                    />
                                                )}
                                            </Slider>
                                            <div
                                                className={`absolute top-4 right-4 bg-white w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 hover:bg-[#EF4444] hover:text-white shadow-md hover:shadow-lg ${isAdmin ? "hidden" : ""}`}
                                            >
                                                <span
                                                    onClick={addToWishlistHandler}
                                                    className="cursor-pointer"
                                                >
                                                    <FavoriteIcon sx={{ fontSize: "26px", color: itemInWishlist ? "#EF4444" : "#333333" }} />
                                                </span>
                                            </div>
                                            <div className="absolute top-20 right-4 bg-white w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 hover:bg-[#54B1CE] hover:text-white shadow-md hover:shadow-lg">
                                                <span
                                                    onClick={handleShareProduct}
                                                    className="cursor-pointer"
                                                    title="Share this product"
                                                >
                                                    <ShareIcon sx={{ fontSize: "26px", color: "#54B1CE" }} />
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="w-full flex gap-4 justify-between">
                                        {product.stock > 0 && (
                                            <button
                                                onClick={itemInCart ? goToCart : addToCartHandler}
                                                disabled={isAdmin}
                                                className="disabled:cursor-not-allowed flex-1 flex items-center justify-center gap-2 text-white bg-gradient-to-r from-[#54B1CE] to-[#3B82F6] rounded-xl py-3 px-6 text-base font-semibold shadow-md hover:shadow-lg hover:from-[#3B82F6] hover:to-[#2563EB] transition-all duration-300 transform hover:scale-105"
                                            >
                                                <ShoppingCartIcon sx={{ fontSize: "24px" }} />
                                                {itemInCart ? "Go to Cart" : "Add to Cart"}
                                            </button>
                                        )}
                                        <button
                                            onClick={buyNow}
                                            disabled={isAdmin || product.stock < 1}
                                            className={`disabled:cursor-not-allowed flex-1 flex items-center justify-center gap-2 text-white rounded-xl py-3 px-6 text-base font-semibold shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105
                                                ${product.stock < 1
                                                    ? "bg-red-600 cursor-not-allowed"
                                                    : "bg-gradient-to-r from-[#F97316] to-[#EF4444] hover:from-[#EF4444] hover:to-[#DC2626]"
                                                }`}
                                        >
                                            <FlashOnIcon sx={{ fontSize: "24px" }} />
                                            {product?.stock < 1 ? "Out of Stock" : "Buy Now"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            {/* Product Details Section */}
                            <div className="w-full">
                                <div className="flex flex-col gap-6 bg-white rounded-2xl p-6 shadow-[0_12px_32px_rgba(31,41,55,0.15)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(84,177,206,0.3)]">
                                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#333333] leading-tight tracking-tight">{product?.name}</h2>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm px-3 py-1.5 bg-gradient-to-r from-[#54B1CE] to-[#3B82F6] rounded-full text-white flex items-center gap-1 font-semibold">
                                            {product?.ratings?.toFixed(1)}
                                            <StarIcon sx={{ fontSize: "16px" }} />
                                        </span>
                                        <span className="text-sm text-[#333333] font-medium">{product?.numOfReviews} Reviews</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm text-[#54B1CE] font-semibold tracking-wide">Special Price</span>
                                        <div className="flex items-baseline gap-4 text-3xl font-bold">
                                            <span className="text-[#333333]">
                                                ₹{(product?.price - product?.discountPrice)?.toLocaleString()}
                                            </span>
                                            <span className="text-lg text-gray-400 line-through">
                                                ₹{product?.price?.toLocaleString()}
                                            </span>
                                            <span className="text-lg text-[#EF4444] font-semibold">
                                                {getDiscount(product?.price, product?.discountPrice)}% off
                                            </span>
                                        </div>
                                    </div>
                                    {product?.stock <= 10 && product?.stock > 0 && (
                                        <span className="text-sm text-red-500 font-semibold animate-pulse">
                                            Hurry, Only {product.stock} left!
                                        </span>
                                    )}
                                    <div className="flex gap-6 items-center">
                                        <img
                                            draggable="false"
                                            className="w-24 h-10 p-1 rounded-lg object-contain bg-gray-50"
                                            src={product.brand?.logo.url}
                                            alt={product?.brand?.name}
                                        />
                                        <span className="text-[#333333] text-sm font-medium">
                                            {product?.warranty === 0
                                                ? "No Warranty"
                                                : `${product?.warranty} Year Brand Warranty`}
                                        </span>
                                    </div>
                                    <div className="flex gap-8 items-center text-sm font-medium">
                                        <p className="text-[#333333] font-semibold">Delivery</p>
                                        <span className="text-[#333333]">
                                            Delivery by {getDeliveryDate()} | ₹40
                                        </span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-8">
                                        <div className="flex flex-col gap-3">
                                            <p className="text-[#333333] font-semibold text-sm tracking-wide">Highlights</p>
                                            <ul className="list-disc pl-6 text-[#333333] text-sm space-y-2">
                                                {product?.highlights?.map((highlight, i) => (
                                                    <li key={i} className="leading-relaxed">{highlight}</li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="flex flex-col gap-3">
                                            <p className="text-[#333333] font-semibold text-sm tracking-wide">Services</p>
                                            <ul className="flex flex-col gap-3 text-[#333333] text-sm">
                                                <li className="flex items-center gap-3">
                                                    <VerifiedUserIcon sx={{ fontSize: "20px", color: "#54B1CE" }} />
                                                    {product?.warranty} Year Brand Warranty
                                                </li>
                                                <li className="flex items-center gap-3">
                                                    <CachedIcon sx={{ fontSize: "20px", color: "#54B1CE" }} />
                                                    7 Days Replacement Policy
                                                </li>
                                                <li className="flex items-center gap-3">
                                                    <CurrencyRupeeIcon sx={{ fontSize: "20px", color: "#54B1CE" }} />
                                                    Cash on Delivery available
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div className="flex gap-8 items-center text-sm font-medium">
                                        <p className="text-[#333333] font-semibold tracking-wide">Seller</p>
                                        <Link className="text-[#54B1CE] hover:text-[#3B82F6] transition-colors duration-200 font-medium" to="/">
                                            {product?.brand?.name}
                                        </Link>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <p className="text-[#333333] font-semibold text-sm tracking-wide">Description</p>
                                        <span className="text-[#333333] text-sm leading-relaxed">{product?.description}</span>
                                    </div>
                                    <div className="w-full rounded-xl bg-white shadow-[0_8px_24px_rgba(31,41,55,0.1)]">
                                        <h1 className="px-6 py-4 bg-gradient-to-r from-[#54B1CE]/10 to-[#3B82F6]/10 text-xl font-semibold text-[#333333] rounded-t-xl">
                                            Specifications
                                        </h1>
                                        <div className="divide-y divide-[#333333]/10">
                                            {product?.specifications?.map((spec, i) => (
                                                <div className="px-6 py-4 flex items-center text-sm" key={i}>
                                                    <p className="text-[#333333] w-1/3 font-semibold">{spec.title}</p>
                                                    <p className="flex-1 text-[#333333]">{spec.description}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="w-full rounded-xl bg-white shadow-[0_8px_24px_rgba(31,41,55,0.1)]">
                                        <div className="flex justify-between items-center px-6 py-4 bg-gradient-to-r from-[#54B1CE]/10 to-[#3B82F6]/10 rounded-t-xl">
                                            <h1 className="text-xl font-semibold text-[#333333]">
                                                Ratings & Reviews
                                            </h1>
                                            <button
                                                onClick={handleDialogClose}
                                                className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#54B1CE] to-[#3B82F6] text-white hover:from-[#3B82F6] hover:to-[#2563EB] shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                                            >
                                                Rate Product
                                            </button>
                                        </div>
                                        <Dialog
                                            aria-labelledby="review-dialog"
                                            open={open}
                                            onClose={handleDialogClose}
                                            PaperProps={{
                                                sx: {
                                                    borderRadius: "16px",
                                                    boxShadow: "0 12px 32px rgba(31,41,55,0.2)",
                                                    background: "linear-gradient(145deg, #FFFFFF, #F5F7FA)",
                                                },
                                            }}
                                        >
                                            <DialogTitle className="text-[#333333] bg-transparent font-semibold text-lg border-b border-[#333333]/20">
                                                Submit Review
                                            </DialogTitle>
                                            <DialogContent className="flex flex-col gap-5 bg-transparent text-[#333333] p-6">
                                                <Rating
                                                    onChange={(e) => setRating(e.target.value)}
                                                    value={rating}
                                                    size="large"
                                                    precision={0.5}
                                                    sx={{ color: "#F97316" }}
                                                />
                                                <TextField
                                                    label="Review"
                                                    multiline
                                                    rows={4}
                                                    sx={{
                                                        width: { xs: 300, sm: 400 },
                                                        '& .MuiInputBase-root': { color: '#333333', background: '#FFFFFF' },
                                                        '& .MuiInputLabel-root': { color: '#54B1CE' },
                                                        '& .MuiOutlinedInput-root': {
                                                            '& fieldset': { borderColor: '#333333' },
                                                            '&:hover fieldset': { borderColor: '#54B1CE' },
                                                            '&.Mui-focused fieldset': { borderColor: '#3B82F6' },
                                                        },
                                                    }}
                                                    variant="outlined"
                                                    value={comment}
                                                    onChange={(e) => setComment(e.target.value)}
                                                />
                                            </DialogContent>
                                            <DialogActions className="bg-transparent p-4">
                                                <button
                                                    onClick={handleDialogClose}
                                                    className="py-2.5 px-6 rounded-xl bg-white text-red-500 hover:bg-red-50 font-semibold shadow-md transition-all duration-300 transform hover:scale-105"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={reviewSubmitHandler}
                                                    className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-[#54B1CE] to-[#3B82F6] text-white hover:from-[#3B82F6] hover:to-[#2563EB] font-semibold shadow-md transition-all duration-300 transform hover:scale-105"
                                                >
                                                    Submit
                                                </button>
                                            </DialogActions>
                                        </Dialog>
                                        <div className="flex items-center px-6 py-4 border-b border-[#333333]/20">
                                            <h1 className="text-2xl font-semibold text-[#333333]">
                                                {product?.ratings?.toFixed(1)}{" "}
                                                <StarIcon sx={{ color: '#F97316', verticalAlign: 'middle' }} />
                                            </h1>
                                            <p className="text-base text-[#333333] ml-3">
                                                ({product?.numOfReviews}) Reviews
                                            </p>
                                        </div>
                                        <div className="w-full">
                                            <RatingReviews productId={productId} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="max-w-7xl mx-auto mt-10 px-4 sm:px-6 lg:px-8">
                            {/* <ProductSlider
                                title={"Recommendation"}
                                products={[...fashionProducts, ...electronicProducts]}
                            /> */}
                        </div>
                        <style>
                            {`
                                @keyframes fadeIn {
                                    from { opacity: 0; transform: translateY(20px); }
                                    to { opacity: 1; transform: translateY(0); }
                                }
                                .animate-fadeIn {
                                    animation: fadeIn 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                                }
                                .custom-toast {
                                    background: linear-gradient(145deg, #FFFFFF, #F5F7FA);
                                    color: #333333;
                                    border-radius: 12px;
                                    font-weight: 600;
                                    box-shadow: 0 6px 16px rgba(31,41,55,0.2);
                                    padding: 12px;
                                }
                                .slick-dots {
                                    bottom: -40px;
                                }
                                .slick-dots li button:before {
                                    color: #54B1CE;
                                    font-size: 14px;
                                    opacity: 0.6;
                                    transition: all 0.3s ease;
                                }
                                .slick-dots li.slick-active button:before {
                                    color: #F97316;
                                    opacity: 1;
                                    transform: scale(1.2);
                                }
                                .slick-prev, .slick-next {
                                    width: 44px;
                                    height: 44px;
                                    background: #FFFFFF;
                                    border-radius: 50%;
                                    box-shadow: 0 4px 12px rgba(31,41,55,0.2);
                                    transition: all 0.3s ease;
                                    z-index: 10;
                                }
                                .slick-prev:hover, .slick-next:hover {
                                    background: #54B1CE;
                                    box-shadow: 0 6px 16px rgba(84,177,206,0.4);
                                }
                                .slick-prev:before, .slick-next:before {
                                    color: #333333;
                                    font-size: 20px;
                                }
                                .slick-prev:hover:before, .slick-next:hover:before {
                                    color: #FFFFFF;
                                }
                                .slick-prev {
                                    left: -50px;
                                }
                                .slick-next {
                                    right: -50px;
                                }
                            `}
                        </style>
                    </main>
                </>
            )}
        </>
    );
};

export default ProductDetails;