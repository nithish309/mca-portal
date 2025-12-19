import { useNavigate } from "react-router-dom";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import aboutimg from "/aboutkec.jpg";
import mcadept from "/mca-dept.jpg";
import entrance from "/entrance.jpeg";

const HomeDashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="w-full min-h-screen bg-[#f3f6fb] flex flex-col items-center font-poppins">

            {/* HERO SECTION */}
            <div className="w-full relative">
                <Carousel
                    autoPlay
                    infiniteLoop
                    showThumbs={false}
                    showStatus={false}
                    showArrows={true}
                >

                    {/* Slide 1 – College Building */}
                    <div>
                        <img
                            className="lg:h-screen w-full object-center brightness-90 md:h-[450px] h-[500px]"
                            src={entrance}
                            alt="entrance"
                            width="1200px"
                        />
                    </div>

                    {/* Slide 2 – Students */}
                    <div>
                        <img
                            className="lg:h-screen w-full object-center brightness-90 md:h-[450px] h-[500px]"
                            src={mcadept}
                            alt="mca-department"
                            width="1200px"
                        />
                    </div>
                    <div>
                        <img
                            className="lg:h-screen w-full object-cover brightness-90 md:h-[450px] h-[500px]"
                            src={aboutimg}
                            alt="building"
                            width="1200px"
                        />
                    </div>
                </Carousel>

                {/* HERO TEXT */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                    <h1 className="text-6xl font-extrabold text-white drop-shadow-xl tracking-wide">
                        KEC
                    </h1>

                    <h2 className="text-4xl font-bold text-white mt-1 drop-shadow-lg">
                        MCA
                    </h2>

                    <p className="text-white text-lg mt-3 max-w-2xl drop-shadow-lg"  style={{ fontFamily: "Century Gothic, sans-serif" }}>
                        Join our vibrant student clubs and exciting events to explore your interests, build real-world skills,
                        collaborate on innovative projects, and grow into a future-ready professional.
                    </p>

                    <button
                        onClick={() => navigate("/Dashboard")}
                        className="mt-6 bg-blue-600 hover:bg-blue-700 px-10 py-3 rounded-full text-white font-semibold text-lg shadow-xl transition"
                    >
                        REGISTER
                    </button>
                </div>
            </div>

            {/* CLUBS SECTION */}
            <div className="w-full max-w-6xl px-4 mt-16">
                <h2 className="text-center text-3xl font-bold text-[#1a2b49] mb-10">
                    Clubs
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Card 1 – Research */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition cursor-pointer">
                        <Carousel
                            autoPlay
                            infiniteLoop
                            showThumbs={false}
                            showStatus={false}
                            showArrows={false}
                        >

                            <img
                                src="https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="Research"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="Research"
                            />
                        </Carousel>

                        <h3 className="text-xl font-bold text-[#1a2b49] mt-4">Research</h3>
                        <p className="text-gray-600 mt-1"   style={{ fontFamily: "Century Gothic, sans-serif" }}
>
                            A community for students passionate about research, innovation, and academic exploration.
                            Members work on research papers, publications, and real-world problem-solving projects.
                        </p>
                    </div>

                    {/* Card 2 – AI */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition cursor-pointer">
                        <Carousel
                            autoPlay
                            infiniteLoop
                            showThumbs={false}
                            showStatus={false}
                            showArrows={false}
                        >
                            <img
                                src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="AI"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="AI"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="AI"
                            />
                        </Carousel>

                        <h3 className="text-xl font-bold text-[#1a2b49] mt-4">AI</h3>
                        <p className="text-gray-600 mt-1"   style={{ fontFamily: "Century Gothic, sans-serif" }}
>
                            A hub for AI enthusiasts to learn, collaborate, and build projects in machine learning,
                            deep learning, data science, and emerging AI technologies.
                        </p>
                    </div>

                    {/* Card 3 – Smart Hack */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition cursor-pointer">
                        <Carousel
                            autoPlay
                            infiniteLoop
                            showThumbs={false}
                            showStatus={false}
                            showArrows={false}
                        >
                            <img
                                src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="Smart Hack"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80"
                                className="rounded-xl w-full h-56 object-cover"
                                alt="Smart Hack"
                            />

                        </Carousel>

                        <h3 className="text-xl font-bold text-[#1a2b49] mt-4">Smart Hack</h3>
                        <p className="text-gray-600 mt-1"  style={{ fontFamily: "Century Gothic, sans-serif" }}>
                            A club that boosts creativity and problem-solving through hackathons, prototyping,
                            tech challenges, and innovation-driven projects.
                        </p>
                    </div>

                </div>
            </div>

            {/* ===================== CONTACT SECTION ===================== */}
            <div className="w-full bg-black mt-20 py-12 shadow-inner">
                <h2 className="text-center text-3xl font-bold text-white mb-8">
                    Contact
                </h2>

                <div className="flex flex-col md:flex-row justify-center items-center gap-10 text-lg text-white">

                    <div className="flex items-center gap-3">
                        <span>📞</span>
                        <p>123-456-7890</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <span>📧</span>
                        <p>mca@tec.com</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <span>📍</span>
                        <p>1234 Street Name, City, State</p>
                    </div>

                </div>
            </div>


        </div>
    );
};

export default HomeDashboard;
