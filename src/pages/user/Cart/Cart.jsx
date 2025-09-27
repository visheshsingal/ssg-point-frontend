/* eslint-disable no-unused-vars */
import CartItem from "./CartItem";
import EmptyCart from "./EmptyCart";
import { useCart } from "../../../context/cart";
import SaveForLater from "./SaveForLater";
import ScrollToTopOnRouteChange from "./../../../utils/ScrollToTopOnRouteChange";
import SeoData from "../../../SEO/SeoData";
import PriceCard from "./PriceCard";
import { useAuth } from "../../../context/auth";
import axios from "axios";

const loadRazorpayScript = () =>
    new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

const Cart = () => {
    const { auth } = useAuth();
    const [cartItems, setCartItems, , , saveLaterItems] = useCart();
    let frontendURL = window.location.origin;

    const handlePayment = async () => {
        const ok = await loadRazorpayScript();
        if (!ok) {
            alert("Failed to load Razorpay SDK. Try again.");
            return;
        }

        try {
            const createRes = await axios.post(
                `${import.meta.env.VITE_SERVER_URL}/api/v1/user/create-order`,
                { products: cartItems },
                { headers: { Authorization: auth?.token } }
            );

            const { order } = createRes.data;

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: "PointAll",
                description: "Order Payment",
                order_id: order.orderId,
                prefill: {
                    name: order.name,
                    email: order.email,
                    contact: order.phone,
                },
                notes: {
                    cart: JSON.stringify(cartItems.map(item => item.productId)),
                    userId: order.userId
                },
                handler: async function (response) {
                    try {
                        await axios.post(
                            `${import.meta.env.VITE_SERVER_URL}/api/v1/user/payment-success`,
                            {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                products: cartItems,
                            },
                            { headers: { Authorization: auth?.token } }
                        );
                        window.location.href = `${frontendURL}/shipping/confirm`;
                    } catch (err) {
                        console.error("Verification failed:", err);
                        window.location.href = `${frontendURL}/shipping/failed`;
                    }
                },
                modal: {
                    ondismiss: function () {
                        window.location.href = `${frontendURL}/shipping/failed`;
                    },
                },
                theme: { color: "#54B1CE" },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error("Payment init error:", error);
            alert("Something went wrong while initiating payment. Try again.");
        }
    };

    const placeOrderHandler = () => {
        handlePayment();
    };

    return (
        <>
            <ScrollToTopOnRouteChange />
            <SeoData title="Shopping Cart | PointAll" />
            <main className="w-full pt-8 pb-12 bg-[#FFFFFF] min-h-screen text-[#333333] font-sans">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 px-4 sm:px-6 lg:px-8">
                    {/* Cart column */}
                    <div className="flex-1">
                        {/* Cart items container */}
                        <div className="flex flex-col bg-white rounded-2xl p-6 shadow-[0_12px_32px_rgba(31,41,55,0.15)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(84,177,206,0.3)]">
                            <span className="font-semibold text-xl px-4 py-3 bg-gradient-to-r from-[#54B1CE]/10 to-[#3B82F6]/10 rounded-t-xl text-[#333333]">
                                My Cart ({cartItems?.length})
                            </span>
                            {cartItems?.length === 0 ? (
                                <EmptyCart />
                            ) : (
                                cartItems?.map((item, i) => (
                                    <CartItem
                                        product={item}
                                        inCart={true}
                                        key={i}
                                    />
                                ))
                            )}
                            {/* Place order btn */}
                            <div className="flex flex-col sm:flex-row justify-between items-center sticky bottom-0 left-0 bg-white rounded-b-xl pt-4">
                                <div
                                    className={`text-sm p-4 ${cartItems.length < 1
                                        ? "hidden"
                                        : "inline-block"
                                        } w-full text-[#333333] font-medium`}
                                >
                                    <p>
                                        For payment purposes, you can use the following test card details:
                                    </p>
                                    <ul className="list-disc pl-6 mt-2 space-y-1">
                                        <li>
                                            <strong>Card Number:</strong> 4242 4242 4242 4242
                                        </li>
                                        <li>
                                            <strong>Expiry Date:</strong> Any future date (e.g., 12/25)
                                        </li>
                                        <li>
                                            <strong>CVV:</strong> Any 3-digit number (e.g., 123)
                                        </li>
                                    </ul>
                                </div>
                                <button
                                    onClick={placeOrderHandler}
                                    disabled={cartItems.length < 1}
                                    className={`${
                                        cartItems.length < 1
                                            ? "hidden"
                                            : "bg-gradient-to-r from-[#F97316] to-[#EF4444] hover:from-[#EF4444] hover:to-[#DC2626]"
                                        } w-full sm:w-1/3 mx-4 my-4 py-4 px-8 text-lg font-semibold text-white rounded-xl shadow-lg hover:shadow-[0_12px_24px_rgba(239,68,68,0.4)] transition-all duration-300 transform hover:scale-105 relative overflow-hidden`}
                                >
                                    <span className="absolute inset-0 rounded-xl pointer-events-none border-2 border-[#F97316]/50 opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
                                    <span className="relative z-10">PLACE ORDER</span>
                                </button>
                            </div>
                        </div>
                        {/* Saved for later items container */}
                        <div className="flex flex-col mt-6 bg-white rounded-2xl p-6 shadow-[0_12px_32px_rgba(31,41,55,0.15)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(84,177,206,0.3)] mb-8">
                            <span className="font-semibold text-xl px-4 py-3 bg-gradient-to-r from-[#54B1CE]/10 to-[#3B82F6]/10 rounded-t-xl text-[#333333]">
                                Saved For Later ({saveLaterItems?.length})
                            </span>
                            {saveLaterItems?.map((item, i) => (
                                <SaveForLater product={item} key={i} />
                            ))}
                        </div>
                    </div>
                    {/* Price Card column */}
                    <PriceCard cartItems={cartItems} />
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
                    `}
                </style>
            </main>
        </>
    );
};

export default Cart;