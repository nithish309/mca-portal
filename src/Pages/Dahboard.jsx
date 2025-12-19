import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import logo from "/logout (1).png";
import jwtDecode from "jwt-decode";
import axios from "axios";
import klogo from "/kec-logo.png";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";


function Dashboard() {
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [type, setType] = useState();
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [clubs, setClubs] = useState([]);
  const [role, setRole] = useState("");
  const [enroll, setEnroll] = useState(false);
  const [enrollClubId, setEnrollClubId] = useState("");
  const [enrollClubName, setEnrollClubName] = useState("");
  const [rollno, setRollno] = useState("");
  const [email, setEmail] = useState("");
  const [cls, setCls] = useState("");
  const [section, setSection] = useState("");

  const [eventName, setEventName] = useState("");
  const [eventClubC, setEventClubC] = useState([]);
  const [eventRegClubId, setEventRegClubId] = useState("");

  const [registerEvents, setRegisterEvents] = useState([]);

  const toggleMenu = () => setMenuOpen(!menuOpen);



  const navigate = useNavigate();


  // Use useCallback to stabilize the function.
  const handleLogout = useCallback(
    (msg, delay = 2000) => {
      setMenuOpen(false);
      localStorage.removeItem("token");
      localStorage.removeItem("email");
      setMessage(msg);
      setType("success");
      setTimeout(() => {
        navigate("/");
      }, delay);
    },
    [navigate]
  );

  const handleManualLogout = () => {
    handleLogout("Logout successfully", 2000);
  };
  const handleDialog = (club_id, club_name) => {
    setEnrollClubId(club_id);
    setEnrollClubName(club_name);
    setEnroll(true);
    document.getElementById('my_modal_4').showModal();
  }

  //enroll student
  const handleEnroll = async (studentEmail, rollno, cls, section) => {
    try {
      const clubId = enrollClubId;

      const token = localStorage.getItem("token");

      if (!studentEmail || !rollno || !cls || !section) {
        setMessage("Fill all fields");
        setType("error");
        return
      }
      if (studentEmail !== userEmail) {
        setMessage("Email does not match your account");
        setType("error");
        return;
      }
      const res = await axios.post(
        "https://portal-mca-other-backend.onrender.com/api/enroll",
        { studentEmail, clubId, rollno, cls, section },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage(res.data.message);
      setType("success");
      setEmail("");
      setRollno("");
      setCls("");
      setSection("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to enroll student");
      setType("error");
    } finally {
      document.getElementById('my_modal_4').close();

    }
  }

  const handleRegDialog = (event_id, event_name, club_id) => {
    setEventName(event_name);
    setEventClubC(event_id);
    setEventRegClubId(club_id);
    document.getElementById('my_modal_5').showModal();
  }

  //register button


  const handleRegEvent = async (e) => {
    try {
      e.preventDefault();
      const event_id = eventClubC;
      const club_id = eventRegClubId;
      const formData = new FormData(e.target);
      const eventRegData = {
        club_id,
        event_id,
        uname: formData.get("uname"),
        email: formData.get("eemail"),
        rollno: formData.get("rollno"),
        dept: formData.get("department"),
        college: formData.get("college"),
      }

      if (eventRegData.email !== userEmail) {
        setMessage("Email does not match your account");
        setType("error");
        return;
      }

      const token = localStorage.getItem("token");
      const res = await axios.post(
        "https://portal-mca-other-backend.onrender.com/api/event-register",
        { eventRegData },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage(res.data.message);
      setType("success");
      e.target.reset();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to register event");
      setType("error");
    } finally {
      document.getElementById('my_modal_5').close();
    }
  }

  //  Fetch clubs
  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("https://portal-mca-other-backend.onrender.com/api/clubs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClubs(res.data.data);
    } catch (error) {
      console.error("Error fetching clubs:", error);
      setMessage("Failed to load clubs");
      setType("error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch registered events



  const handleRegister = async () => {

    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`https://portal-mca-other-backend.onrender.com/api/register-events?email=${userEmail}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRegisterEvents(res.data.data);
      setMessage(res.data.message);
      setType("success");
      setMenuOpen(false);
      document.getElementById('my_modal_7').showModal();

    } catch (error) {
      setMessage(error.response?.data?.message || "Error fetching registered events");
      setType("error");
    }
  }


  useEffect(() => {
    const token = localStorage.getItem("token");
    setUserEmail(localStorage.getItem("email"));
    let timeoutId;

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const decoded = jwtDecode(token);
      const now = Date.now() / 1000; // current time in seconds
      const expiredMessage = "Session expired. Please login again.";

      if (!decoded.exp || decoded.exp < now) {
        handleLogout(expiredMessage, 2000);
        return;
      }
      setRole(decoded.role);

      // Ensure remainingTime is a positive number
      let remainingTime = Math.max(0, (decoded.exp - now) * 1000);

      timeoutId = setTimeout(() => {
        handleLogout(expiredMessage, 2000);
      }, remainingTime);

      fetchData();

      // Cleanup function to clear the timeout on unmount or re-run

      return () => clearTimeout(timeoutId);

    } catch (error) {
      console.error("Token decoding error:", error);
      handleLogout("Invalid token. Please login again", 2000);
    }
  }, [navigate, handleLogout, fetchData]);

  useEffect(() => {
    if (message) {
      setTimeout(() => {
        setMessage("");
      }, 2000);
    }
  }, [message]);



  const canViewEvent = (eventAccess) => {
    if (eventAccess === "Intra department" && role === "student") return true;

    if (
      eventAccess === "Intra college" &&
      (role === "student" || role === "studentIntra")
    )
      return true;

    if (
      eventAccess === "Inter college" &&
      (role === "student" || role === "studentIntra" || role === "guest")
    )
      return true;

    return false;
  };
  const getEventStatus = (event) => {
    const eventDate = new Date(event.eventDate);
    const regStart = new Date(event.eventRegistrationStart);
    const regEnd = new Date(event.eventRegistrationEnd);
    const today = new Date();

    let msg = "";
    let showBtn = false;

    const diffMs = regEnd - today;


    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));//1000 ms  ×  60 sec  ×  60 min  ×  24 hours ms->days

    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));//1000 ms  ×  60 sec  ×  60 min x 24 hours days->hours

    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));//1000 ms  ×  60 sec  ×  60 min hours->minutes

    // Show alert only when 1 day left & NOT repeated
    if (diffDays < 1 && diffDays >= 0 && !sessionStorage.getItem(`alertShown_${event.eventId}`)) {
      alert(
        `⏳ Registration Closing Soon! for the event : ${event.eventName}\n\n` +
        `Ends in : ${diffDays} day : ${diffHours} hours : ${diffMinutes} minutes`
      );

      // Mark alert as shown
      sessionStorage.setItem(`alertShown_${event.eventId}`, "true");
    }


    if (today < regStart) {
      msg = "Registration not started";
    }
    else if (today >= regStart && today <= regEnd) {
      showBtn = true;
    }
    else if (today > regEnd && today < eventDate) {
      msg = "Registration closed";
    }
    else {
      msg = "Completed";
    }

    return { msg, showBtn };
  };

  const getCurrentAcademicYearRange = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    let startYear, endYear;

    // Academic year starts August (7) 1st starts (0-->jan,11-->dec)
    if (currentMonth >= 8) {
      startYear = currentYear;
      endYear = currentYear + 1;
    } else {
      startYear = currentYear - 1;
      endYear = currentYear;
    }

    // August 1st of the start year
    const startDate = new Date(startYear, 8, 1);
    // June 30th of the end year
    const endDate = new Date(endYear, 5, 30);

    return { startDate, endDate };
  };


  return (
    <>
      {/*  Alert Message */}
      {message && (
        <div
          role="alert"
          className={`alert ${type === "success" ? "alert-success" : "alert-error"
            } shadow-lg fixed top-30 left-1/2 transform -translate-x-1/2 z-[80] `}
        >
          {type === "success" ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 shrink-0 stroke-current"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12l2 2 4-4"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 shrink-0 stroke-current"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
          <span>{message}</span>
        </div>
      )}


      {/*  Navbar */}
      <div
        className="navbar shadow fixed top-0 left-0 w-full z-50 p-8 font-poppins bg-gradient-to-b from-indigo-50 to-indigo-100"
      // style={{ backgroundColor: '#f0f2f5' }} //fontFamily: 'century gothic',
      >
        {/* Left: Menu button */}
        <div className="navbar-start flex-1 md:hidden lg:hidden">
          <button
            onClick={toggleMenu}
            className="btn btn-ghost btn-circle"
            aria-label="Open menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
        <div className="navbar-start flex-1 md:flex lg:flex hidden">
          <img src={klogo} alt="logo" className="w-13 h-12 mr-3 hover:scale-110 transition duration-300 ease-in-out cursor-pointer" onClick={() => navigate("/home")} />

          <h1 className="text-2xl font-bold text-[#03C755] font-poppins">Portal for Clubs and Events</h1>

        </div>


        {/* Right: Search + Profile dropdown */}

        <div className="flex justify-end flex-1">
          <div className="mt-3 hover:scale-110 transition duration-300 ease-in-out cursor-pointer" onClick={() => navigate("/home")}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
              strokeWidth="1.5" stroke="currentColor" className="size-[2em]">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 10.5L12 4l9 6.5M5 11v7.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V11" />
            </svg>
          </div>

          <div className="dropdown dropdown-end hidden md:block">

            <div
              tabIndex={0}
              role="button"
            >
              <div className="avatar avatar-placeholder">
                <div className="bg-secondary text-neutral-content w-12 rounded-full transition duration-300 ease-in-out hover:scale-110 lg:ml-4 md:ml-4">
                  <span>{userEmail && userEmail.charAt(0).toUpperCase()}</span>
                </div>
              </div>
            </div>

            <ul
              tabIndex={-1}
              className="menu menu-md dropdown-content bg-base-100 rounded-box z-50 mt-3 p-2 shadow w-64"
            >
              <li>
                <p>{userEmail}</p>
              </li>
              <li>
                <button onClick={handleRegister}>
                  Registered Events
                </button>
              </li>
              <li>
                <p
                  onClick={handleManualLogout}
                  className="text-sm cursor-pointer"
                >
                  Logout
                </p>
              </li>
            </ul>
          </div>
        </div>

        {/* Overlay and Sidebar */}
        <div
          className={`fixed top-0 left-0 w-full h-full bg-black/50 overflow-transition-opacity duration-500 ease-in-out text-xl font-bold ${menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
            }`}
          onClick={toggleMenu}
        ></div>

        <div
          className={`fixed top-0 left-0 h-full w-80 overflow-y-auto bg-base-200 p-8 transition-transform duration-500 ease-in-out z-50 ${menuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <button
            onClick={toggleMenu}
            className="absolute top-4 right-4 text-xl text-gray-500 hover:text-rose-500 transition-colors"
          >
            ✕
          </button>
          <ul className="flex flex-col h-full">
            <li
              className="md:hidden sm:block mb-4 px-20 mt-auto"
              onClick={handleManualLogout}
            >
              <img className="w-10 rounded-full mx-auto" src={logo} alt="Logout" />
            </li>
            <li className="md:hidden sm:block mb-4">{userEmail}</li>
            <li className="md:hidden sm:block mb-1 mx-auto">
              <button onClick={handleRegister}>
                Registered Events
              </button>
            </li>
          </ul>
        </div>
      </div>
      {/* Main Content */}
      <div
        className="pt-40 flex flex-col md:flex-row md:flex-wrap justify-start items-start bg-gradient-to-b from-indigo-100 via-pink-50 to-purple-100"//font-poppins
        style={{
          fontFamily: 'century gothic, Times, serif',
        }}

      >


        {/* Home Section */}
        {
          loading ? (
            <div className="flex justify-center items-center w-full h-screen">
              <span className="loading loading-bars loading-xs"></span>
              <span className="loading loading-bars loading-sm"></span>
              <span className="loading loading-bars loading-md"></span>
              <span className="loading loading-bars loading-lg"></span>
              <span className="loading loading-bars loading-xl"></span>
            </div>
          ) : (
            clubs.length > 0 ? (

              clubs.map((club) => (
                <div
                  id="home"
                  className="scroll-mt-32 mb-10 p-6 "
                  key={club._id}
                >
                  <div className="card w-80 md:w-100 m-2 lg:w-[442px] shadow-lg mx-2
                  transform-gpu transition-transform duration-500 
                  hover:scale-105 hover:shadow-2xl hover:shadow-black/80">

                    <div className="card-body shadow-xl">

                      <div className="rounded-2xl shadow-xs p-4 cursor-pointer">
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
                      </div>

                      <h1 className="lg:text-2xl font-bold text-center text-xl font-poppins text-transparent bg-clip-text bg-gradient-to-r from-[#ff00cc] to-[#3333ff]">{club.name}</h1>
                      <h2 className="text-lg text-[17px] font-bold text-secondary font-poppins text-transparent bg-clip-text bg-gradient-to-r from-[#ff00cc] to-[#3333ff]">Coordinator</h2>
                      <h2 className="font-bold">
                        <span className="text-orange-600">Name : </span><span className="font-light">{club.coordinators[0].name}</span>
                      </h2>
                      <h2 className="font-bold">

                        <span className="text-orange-600">Email : </span> <span className="font-light">{club.coordinators[0].email}</span>
                      </h2>
                      {
                        club.members.length >= 1 || club.secretaryEmail || club.additionalSecretaryEmail || club.jointSecretaryEmail ?
                          <h2 className="lg:font-bold text-lg text-[17px] font-bold text-secondary mt-2 text-center">Members</h2> : null
                      }

                      {club.secretaryName && club.secretaryEmail && (
                        <>
                          <h2 className="lg:font-bold text-md text-[17px] font-bold text-indigo-600">Secretary</h2>

                          <h2 className="font-bold">
                            Name : <span className="font-light">{club.secretaryName}</span>
                          </h2>
                          <h2 className="font-bold">
                            Email : <span className="font-light">{club.secretaryEmail}</span>
                          </h2>
                        </>
                      )}
                      {club.additionalSecretaryName && club.additionalSecretaryEmail && (
                        <>
                          <h2 className="lg:font-bold text-md text-[17px] font-bold text-indigo-600">Additional Secretary</h2>

                          <h2 className="font-bold">
                            Name : <span className="font-light">{club.additionalSecretaryName}</span>
                          </h2>
                          <h2 className="font-bold">
                            Email : <span className="font-light">{club.additionalSecretaryEmail}</span>
                          </h2>
                        </>
                      )}
                      {club.jointSecretaryName && club.jointSecretaryEmail && (
                        <>
                          <h2 className="lg:font-bold text-md text-[17px] font-bold text-indigo-600">Join Secretary</h2>

                          <h2 className="font-bold">
                            Name : <span className="font-light">{club.jointSecretaryName}</span>
                          </h2>
                          <h2 className="font-bold">
                            Email : <span className="font-light">{club.jointSecretaryEmail}</span>
                          </h2>
                        </>
                      )}
                      {club.members.length > 0 && (
                        club.members.map((member) => (

                          <div className="flex flex-col gap-2" key={member._id}>

                            <h2 className="lg:font-bold text-md text-[17px] font-bold text-indigo-600" >Member</h2>
                            <h2 className="font-bold">
                              Name : <span className="font-light">{member.name}</span>
                            </h2>
                            <h2 className="font-bold">
                              Email : <span className="font-light">{member.email}</span>
                            </h2>
                          </div>

                        ))

                      )}

                      {/* diplay register events */}


                      <div className="card-actions justify-end">
                        <dialog id="my_modal_7" className="modal">
                          <div className="modal-box w-11/12 max-w-5xl lg:max-w-3xl lg:px-3">

                            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => document.getElementById("my_modal_7").close()}>
                              ✕
                            </button>


                            <h2 className="flex flex-col gap-2 text-lg font-bold text-secondary text-center mb-4 lg:text-2xl">
                              Event Registration History
                              <span className="text-primary">({registerEvents.length})</span>

                            </h2>
                            {registerEvents.length === 0 ? (
                              <p className="text-center text-lg">Loading...</p>
                            ) : (
                              <div className="overflow-x-auto mb-5">

                                <table className="table">
                                  <thead>
                                    <tr>
                                      <th></th>
                                      <th>Name</th>
                                      <th>Venue</th>
                                      <th>Date</th>
                                      <th>Registered Date</th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {registerEvents.map((event, i) => (
                                      <tr key={i}>
                                        <th>{i + 1}</th>
                                        <td>{event.name}</td>
                                        <td>{event.venue}</td>
                                        <td>{new Date(event.date).toDateString("en-IN")}</td>
                                        {event.registered.map((user) => user.email === userEmail &&
                                          <td key={user._id}>{new Date(user.registeredAt).toDateString("en-IN")}</td>
                                        )}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}

                          </div>
                        </dialog>
                      </div>


                      <div className="card-actions justify-end">
                        <dialog id="my_modal_4" className="modal">
                          <div className="modal-box w-11/12 max-w-5xl lg:max-w-md max-w-80">
                            <div className="modal-action">
                              <form method="dialog">
                                {/* if there is a button, it will close the modal */}
                                <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => document.getElementById('my_modal_4').close()}>✕</button>
                                {
                                  enroll &&
                                  <fieldset className="fieldset bg-base-200 border-base-200 rounded-box border w-72 p-4 mb-5 lg:w-96">
                                    <legend className="fieldset-legend">Enroll for {enrollClubName}</legend>

                                    <label className="label">Rollno</label>
                                    <input type="text" className="input" placeholder="Rollno" value={rollno} onChange={(e) => setRollno(e.target.value)} required />

                                    <label className="label mt-2">Email</label>
                                    <input type="email" className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />


                                    <label className="label mt-2">Class</label>
                                    <select
                                      className="select select-bordered w-full max-w-xs"
                                      value={cls}
                                      onChange={(e) => setCls(e.target.value)}
                                      required
                                    >
                                      <option value="" disabled>
                                        Select Class
                                      </option>
                                      <option>1</option>
                                      <option>2</option>
                                    </select>
                                    <label className="label mt-2">Section</label>
                                    <select
                                      className="select select-bordered w-full max-w-xs"
                                      value={section}
                                      onChange={(e) => setSection(e.target.value)}
                                      required
                                    >
                                      <option value="" disabled>
                                        Select Section
                                      </option>
                                      <option>A</option>
                                      <option>B</option>
                                    </select>

                                  </fieldset>

                                }
                                <button className="btn bg-orange-500 hover:bg-orange-600 transform transition-transform duration-300 hover:scale-110 text-white" onClick={(e) => {
                                  e.preventDefault();
                                  handleEnroll(email, rollno, cls, section);
                                }}>Enroll</button>
                              </form>
                            </div>
                          </div>
                        </dialog>
                      </div>
                      {
                        role === "student" &&
                        <div className="flex justify-end">
                          <button className="btn btn-primary w-full  transform transition-transform duration-300 hover:scale-110 font-poppins" onClick={() => handleDialog(club._id, club.name)}>Enroll</button>
                        </div>
                      }
                      {/*role based evend regestration*/}
                      {
                        club.events.length > 0 &&
                        <h2 className="lg:font-bold text-lg text-[17px] font-bold text-secondary mt-2 text-center">Events</h2>

                      }
                      {club.events
                        .filter((event) => canViewEvent(event.eventAccess))
                        .filter((event) => {
                          const eventDate = new Date(event.eventDate);

                          const { startDate, endDate } = getCurrentAcademicYearRange();

                          return eventDate >= startDate && eventDate < endDate;
                        })
                        .map((event) => {

                          const { msg, showBtn } = getEventStatus(event);

                          return (
                            <div className="flex flex-col gap-2" key={event.eventId}>

                              <h2 className="lg:font-bold text-md text-[19px] font-bold text-info">
                                {event.eventName}
                              </h2>

                              <h2 className="font-bold">
                                <span className="font-light">{event.eventDescription}</span>
                              </h2>

                              <h2 className="font-bold">
                                <span className="text-orange-400">Date : </span>
                                <span className="font-light">{new Date(event.eventDate).toDateString('en-IN')}</span>
                              </h2>

                              <h2 className="font-bold">
                                <span className="text-orange-400">Registration Start : </span>
                                <span className="font-light">{new Date(event.eventRegistrationStart).toDateString('en-IN')}</span>
                              </h2>

                              <h2 className="font-bold">
                                <span className="text-orange-400">Registration End : </span>
                                <span className="font-light">{new Date(event.eventRegistrationEnd).toDateString('en-IN')}</span>
                              </h2>

                              <div className="flex justify-end">

                                {showBtn ? (
                                  <button
                                    className="btn bg-purple-500 hover:bg-purple-600 text-white mt-2 w-full transform transition-transform duration-300 hover:scale-110"
                                    onClick={() =>
                                      handleRegDialog(event.eventId, event.eventName, club._id)
                                    }
                                  >
                                    Register
                                  </button>
                                ) : (
                                  msg === "Completed" ? (
                                    <div className="badge badge-xs badge-success mt-2 ">{msg}</div>
                                  ) : msg === "Registration closed" ? (
                                    <div className="badge badge-xs badge-error mt-2">{msg}</div>
                                  ) : (
                                    <div className="badge badge-xs badge-info mt-2">{msg}</div>
                                  )
                                )}

                              </div>

                            </div>
                          );
                        })}


                      <div className="card-actions justify-end">
                        <dialog id="my_modal_5" className="modal modal-middle sm:modal-middle p-8">
                          <div className="modal-box w-full p-6 flex flex-col items-center justify-center relative">
                            {/* Close button */}
                            <button
                              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                              onClick={() => document.getElementById('my_modal_5').close()}
                            >
                              ✕
                            </button>
                            {/* Centered form content */}
                            <form method="dialog" className="flex flex-col mt-8 gap-6 w-full h-full justify-center" onSubmit={(e) => handleRegEvent(e)}>
                              <h2 className="lg:font-bold text-lg text-[17px] font-bold text-secondary mt-2 text-center">Register for {eventName}</h2>

                              <input type="text" name="uname" className="input validator w-full border border-none" required placeholder="Name"
                                pattern="[A-Za-z]+" minLength="3" maxLength="30" title="Only letters" />


                              <input name="eemail" className="input validator w-full border border-none" type="email" required placeholder="Email" title="mail@gmail.com" />

                              <input name="rollno" type="text" className="input validator w-full border border-none" required placeholder="Roll Number"
                                pattern="[A-Za-z0-9]+" minLength="3" maxLength="30" title="Only letters, numbers" />

                              <input type="text" name="department" className="input validator w-full border border-none" required placeholder="department"
                                pattern="[A-Za-z\- ]*" minLength="2" maxLength="30" title="Only letters, dash or space" />

                              <input type="text" name="college" className="input validator w-full border border-none" required placeholder="College name with location"
                                pattern="[A-Za-z0-9\- ]+" minLength="3" maxLength="50" title="Only letters, numbers , dash or space" />


                              <div className="flex justify-end mt-2">
                                <button className="btn btn-secondary w-16 mt-2">Submit</button>
                              </div>
                            </form>
                          </div>
                        </dialog>
                      </div>

                    </div>

                  </div>

                </div>

              ))
            ) :
              (
                <div className="scroll-mt-32 mb-10 p-6 flex">
                  <h1 className="text-2xl font-bold text-xl">No Clubs Found</h1>
                </div>
              ))
        }

      </div>

    </>
  );
}

export default Dashboard;