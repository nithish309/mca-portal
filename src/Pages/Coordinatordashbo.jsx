import logo from "/logout (1).png";
import { useNavigate } from "react-router-dom";
import { useCallback, useState, useEffect } from "react";
import axios from "axios";
import del from "/bin.png";
import add from "/plus-sign.png"
import jwtDecode from "jwt-decode";
import "cally";//for calendar
import 'react-day-picker/dist/style.css';
import edit from "/pencil.png";
import klogo from "/kec-logo.png";


function CoordinatorDashboard() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [type, setType] = useState();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [clubs, setClubs] = useState([]);
  const [students, setStudents] = useState([]);
  const [access, setAccess] = useState(null);
  const [eventClub, setEventClub] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [registrationStart, setRegistrationStart] = useState("");
  const [registrationEnd, setRegistrationEnd] = useState("");

  const [showPopover, setShowPopover] = useState(false);
  const [showStartPopover, setShowStartPopover] = useState(false);
  const [showEndPopover, setShowEndPopover] = useState(false);

  const [loading, setLoading] = useState(true);

  const [editEventName, setEditEventName] = useState("");
  const [editEventDesc, setEditEventDesc] = useState("");
  const [editEventVenue, setEditEventVenue] = useState("");

  const [selectedEvent, setSelectedEvent] = useState();
  const [selectedClubId, setSelectedClubId] = useState();

  const [eventRegData, setEventRegData] = useState(null);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  // useCallback to stabilize the function.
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
      setMessage(error.response?.data?.message);
      setType("error");
    } finally {
      setLoading(false);
    }

  };

  //Fetch students
  const fetchStudents = async (club_id) => {
    const token = localStorage.getItem("token");

    try {
      333
      const res = await axios.get(
        `https://portal-mca-other-backend.onrender.com/api/enrolled-students/${club_id}?email=${userEmail}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // On success, set student data
      setStudents(res.data.data);
      return true; // signal success

    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);

      setMessage(error.response?.data?.message);
      setType("error");

      //  Rethrow to prevent dialog from opening
      throw new Error(error.response?.data?.message);

    } finally {
      setLoading(false);
    }
  };

  const handleClear = async (club_id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(`https://portal-mca-other-backend.onrender.com/api/enrolled-clear-students/${club_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        });

      setMessage(res.data.message);
      setType("success");
      fetchStudents(club_id);
      fetchData();
    } catch (error) {
      console.error("Error fetching students:", error);
      setMessage(error.response?.data?.message);
      setType("error");
    }
  }
  const handleDialog = async (club_id) => {
    try {
      await fetchStudents(club_id); // will throw if not authorized
      document.getElementById("my_modal_4").showModal(); // open only on success
    } catch (error) {
      console.error(error.message);
    }
  };


  const handleClickRole = (e, club_id, email) => {
    e.preventDefault();
    addRole(club_id, e.target.innerText, email);
  }

  const addRole = async (club_id, position, email) => {

    try {
      if (position === "additional secretary")
        position = "A-secretary";
      else if (position === "joint secretary")
        position = "J-secretary";
      const token = localStorage.getItem("token");
      const data = { club_id, position, email };
      const res = await axios.put(`https://portal-mca-other-backend.onrender.com/api/position/${club_id}`,
        data,
        {
          headers: { Authorization: `Bearer ${token}` },
        });
      setMessage(res.data.message);
      setType("success");
      fetchStudents(club_id);
      fetchData();
      document.getElementById("my_modal_4").close();

    } catch (error) {
      console.error("Error fetching students:", error);
      setMessage(error.response?.data?.message);
      setType("error");
    }
  }

  const handleRemoveRole = async (club_id, email) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`https://portal-mca-other-backend.onrender.com/api/position-remove/${club_id}`,
        { email },
        {
          headers: { Authorization: `Bearer ${token}` },
        });
      setMessage(res.data.message);
      setType("success");
      fetchStudents(club_id);
      fetchData();

    } catch (error) {
      console.error("Error fetching students:", error);
      setMessage(error.response?.data?.message);
      setType("error");
    }
  }

  const handleAddEvent = async (club_id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `https://portal-mca-other-backend.onrender.com/api/event/coordinator-check/${club_id}?email=${userEmail}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.isCoordinator) {
        setEventClub(club_id);
        document.getElementById("my_modal_5").showModal(); // open only if coordinator
      } else {
        setMessage("You are not a coordinator of this club");
        setType("error");
      }
    } catch (error) {
      console.error("Error checking coordinator:", error);
      setMessage(error.response?.data?.message || "Server error");
      setType("error");
    }
  };

  const handleEventDetail = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const eventData = {
      name: formData.get("eventname"),
      description: formData.get("about"),
      date: selectedDate,
      venue: formData.get("venue"),
      registrationStart: registrationStart,
      registrationEnd: registrationEnd,
      access: access,
      club: eventClub,
    };

    const today = new Date();

    //  create date objects
    const eventDate = new Date(eventData.date);
    const regStart = new Date(eventData.registrationStart);
    const regEnd = new Date(eventData.registrationEnd);

    if (
      !eventData.name ||
      !eventData.date ||
      !eventData.registrationStart ||
      !eventData.registrationEnd ||
      !eventData.venue ||
      !eventData.club ||
      !eventData.access
    ) {
      alert("All fields are required");
      return;
    }

    if (eventDate <= today || regStart <= today || regEnd <= today) {
      alert("Dates should not be in the past");
      return;
    }

    if (regStart >= eventDate || regEnd >= eventDate) {
      alert("Registration dates should not be after the event date");
      return;
    }

    if (regStart >= regEnd) {
      alert("Registration start date should not be after registration end date");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await axios.post(
        `https://portal-mca-other-backend.onrender.com/api/event/`,
        { club_id: eventClub, event: eventData },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setMessage(res.data.message);
      setType("success");
      fetchData();
    } catch (error) {
      console.error("Event add error:", error);
      setMessage(error.response?.data?.message || "Server error");
      setType("error");
    } finally {
      e.target.reset();
      setAccess(null);
      setEventClub("");
      setRegistrationStart("");
      setRegistrationEnd("");
      setSelectedDate("");
      document.getElementById("my_modal_5").close();
    }
  };

  const handleEditEvent = async (event, club_id) => {
    setEditEventName(event.eventName);
    setEditEventDesc(event.eventDescription);
    setEditEventVenue(event.eventVenue);
    setSelectedEvent(event);
    setSelectedClubId(club_id);

    document.getElementById('my_modal_6').showModal();
  }
  const handleUpdateEvent = async (event, club_id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `https://portal-mca-other-backend.onrender.com/api/edit-event/${event.eventId}`,
        { eventId: event.eventId, eventname: editEventName, eventdes: editEventDesc, eventvenue: editEventVenue, clubId: club_id, email: userEmail },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage(res.data.message);
      setType("success");
      fetchData();
    } catch (error) {
      console.error("Error updating event:", error);
      setMessage(error.response?.data?.message || "Server error");
      setType("error");
    }
  }

  const handleEventReg = async (club_id, event_id) => {

    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `https://portal-mca-other-backend.onrender.com/api/event/coordinator-check/${club_id}?email=${userEmail}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data.isCoordinator) {
        document.getElementById('my_modal_7').showModal();
        try {
          const token = localStorage.getItem("token");
          const res1 = await axios.get(
            `https://portal-mca-other-backend.onrender.com/api/events/${event_id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setEventRegData(res1.data.data);
        } catch (error) {
          console.error("Error fetching events:", error);
          setMessage(error.response?.data?.message || "Server error");
          setType("error");
        }

      } else {
        setMessage("You are not a coordinator of this event");
        setType("error");
      }
    } catch (error) {
      console.error("Error checking coordinator:", error);
      setMessage(error.response?.data?.message || "Server error");
      setType("error");
    }
  }


  //Secure useEffect with token + role + expiry check
  useEffect(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    setUserEmail(email);
    let timeoutId;

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const decoded = jwtDecode(token);

      const now = Date.now() / 1000;
      const expiredMessage = "Session expired. Please login again.";

      if (!decoded.exp || decoded.exp < now) {
        handleLogout(expiredMessage, 2000);
        return;
      }

      //  Auto logout when token expires
      const remainingTime = Math.max(0, (decoded.exp - now) * 1000);
      timeoutId = setTimeout(() => {
        handleLogout(expiredMessage, 2000);
      }, remainingTime);

      //  Fetch page data
      fetchData();

      return () => clearTimeout(timeoutId);
    } catch (error) {
      console.error("Token decoding error:", error);
      handleLogout("Invalid token. Please login again", 2000);
    }
  }, [navigate, handleLogout]);

  useEffect(() => {
    if (message) {
      setTimeout(() => {
        setMessage("");
      }, 2000);
    }
  }, [message]);

  useEffect(() => {
    const cally = document.querySelector("#cally");
    const callyStart = document.querySelector("#cally-start");
    const callyEnd = document.querySelector("#cally-end");

    const handleEvent = (event, setter, closePopover) => {
      const date = event.target.value;
      if (date) {
        setter(date);
        closePopover(false);
      }
    };

    const handleEventWrapper = (setter, closePopover) => (e) =>
      handleEvent(e, setter, closePopover);

    if (cally)
      cally.addEventListener("change", handleEventWrapper(setSelectedDate, setShowPopover));
    if (callyStart)
      callyStart.addEventListener("change", handleEventWrapper(setRegistrationStart, setShowStartPopover));
    if (callyEnd)
      callyEnd.addEventListener("change", handleEventWrapper(setRegistrationEnd, setShowEndPopover));

    return () => {
      if (cally)
        cally.removeEventListener("change", handleEventWrapper(setSelectedDate, setShowPopover));
      if (callyStart)
        callyStart.removeEventListener("change", handleEventWrapper(setRegistrationStart, setShowStartPopover));
      if (callyEnd)
        callyEnd.removeEventListener("change", handleEventWrapper(setRegistrationEnd, setShowEndPopover));
    };
  }, [showPopover, showStartPopover, showEndPopover]);

  return (
    <>
      {/*  Alert Message */}
      {message && (
        <div
          role="alert"
          className={`alert ${type === "success" ? "alert-success" : "alert-error"
            } shadow-lg fixed top-32 left-1/2 transform -translate-x-1/2 z-10`}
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
        style={{ fontFamily: 'century gothic, Times, serif' }}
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
                  <img src={klogo} alt="logo" className="w-13 h-12 mr-3 hover:scale-110 transition duration-300 ease-in-out" />
        
                  <h1 className="text-2xl font-bold text-[#03C755] font-poppins">Portal for Clubs and Events</h1>
        
                </div>

        {/* Right: Profile dropdown */}
        <div className="flex justify-end flex-1">
          <div className="dropdown dropdown-end hidden md:block">
            <div
              tabIndex={0}
              role="button"
            >
              <div className="avatar avatar-placeholder">
                <div className="bg-secondary text-neutral-content w-12 rounded-full">
                  <span>{userEmail.charAt(0).toUpperCase()}</span>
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
              <img className="w-10 rounded-full" src={logo} alt="Logout" />
            </li>
            <li className="md:hidden sm:block mb-4">{userEmail}</li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div
        className="pt-40 flex flex-col md:flex-row md:flex-wrap justify-start items-start  bg-gradient-to-b from-indigo-100 via-pink-50 to-purple-100"
        style={{ fontFamily: 'century gothic, Times, serif' }}
      >
        {/* Home Section */}
        {
          loading ? (
            <div className="flex justify-center items-center w-full   h-screen">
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
                  className="scroll-mt-32 mb-10 p-6"
                  key={club._id}
                >
                  <div className="card w-80 md:w-100 m-2 lg:w-[442px] shadow-lg mx-2
                  transform-gpu transition-transform duration-500 
                  hover:scale-105 hover:shadow-2xl hover:shadow-black/80 bg-gradient-to-b from-[#e0f2ff] via-[#f3e8ff] to-white">

                    <div className="card-body">

                      <h1 className="lg:text-2xl font-bold text-center text-xl font-poppins text-transparent bg-clip-text bg-gradient-to-r from-[#ff00cc] to-[#3333ff]">{club.name}</h1>
                      <h2 className="text-lg text-[17px] font-bold text-secondary font-poppins text-transparent bg-clip-text bg-gradient-to-r from-[#ff00cc] to-[#3333ff]">Coordinator</h2>
                      <h2 className="font-bold">
                        Name : <span className="font-light">{club.coordinators[0].name}</span>
                      </h2>
                      <h2 className="font-bold">
                        Email : <span className="font-light">{club.coordinators[0].email}</span>
                      </h2>


                      <h2 className="lg:font-bold text-lg text-[17px] font-bold text-secondary mt-2 text-center">Members</h2>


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

                      <p className="text-blue-600 underline text-md text-end hover:cursor-pointer" onClick={() => handleDialog(club._id)}>Add</p>
                      <div className="card-actions justify-end">
                        <dialog id="my_modal_4" className="modal">
                          <div className="modal-box w-11/12 max-w-5xl lg:max-w-4xl lg:px-3">
                            <div className="modal-action">
                              <form method="dialog">
                                {/* it will close the modal */}
                                <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                                <h2 className="text-lg font-bold text-secondary text-center mb-4 lg:text-2xl">Enrolls</h2>
                                {

                                  Array.isArray(students) && students.length === 0 ? (
                                    <p className="text-2xl font-bold text-red-600 flex justify-center">No Students Found</p>)
                                    : (
                                      <div className="max-h-[70vh] max-w-[85vw] overflow-x-auto overflow-y-auto relative">
                                        <table className="table w-full text-sm md:text-base">
                                          {/* head */}
                                          <thead>
                                            <tr>
                                              <th></th>
                                              <th>Roll Number</th>
                                              <th>Name</th>
                                              <th className="text-center">Email</th>
                                              <th>Class</th>
                                              <th>Section</th>
                                              <th>Actions</th>
                                            </tr>
                                          </thead>

                                          <tbody>
                                            {
                                              students.map((student) => (
                                                <tr key={student._id} className="hover:cursor-pointer hover:bg-base-200">
                                                  <td>
                                                    <div
                                                      className={`badge badge-xs badge-outline ${student.role === "secretary"
                                                        ? "badge-success"
                                                        : student.role === "A-secretary"
                                                          ? "badge-primary"
                                                          : student.role === "J-secretary"
                                                            ? "badge-error"
                                                            : student.role === "member"
                                                              ? "badge-secondary"
                                                              : "badge-info"
                                                        }`}
                                                    >
                                                      {student.role}
                                                    </div>

                                                  </td>

                                                  <td>
                                                    <div className="flex items-center gap-3">
                                                      <div className="font-light">{student.rollno}</div>
                                                    </div>
                                                  </td>

                                                  <td>{student.name}</td>
                                                  <td>{student.email}</td>
                                                  <td>{student.cls}</td>
                                                  <td>{student.section}</td>

                                                  {/* Actions */}
                                                  <td className="flex flex-row items-center gap-4 overflow-visible relative">
                                                    {/* Add Button with Dropdown */}
                                                    <div className="tooltip tooltip-top" data-tip="Add position">
                                                      <div className="dropdown dropdown-left dropdown-center overflow-visible">
                                                        <div tabIndex={0} role="button" className="cursor-pointer">
                                                          <img
                                                            src={add}
                                                            alt="Add"
                                                            className="w-5 hover:scale-110 transition-transform"
                                                          />
                                                        </div>

                                                        {/*Dropdown scrollable */}
                                                        <ul
                                                          tabIndex={0}
                                                          className="dropdown-content menu bg-base-100 rounded-box z-[100] w-52 p-3 mt-2 gap-2 shadow-lg max-h-[200px] overflow-y-auto"
                                                        >
                                                          <li><button onClick={(e) => handleClickRole(e, student.clubs[0].clubId, student.email)}>secretary</button></li>
                                                          <li> <button onClick={(e) => handleClickRole(e, student.clubs[0].clubId, student.email)}>additional secretary</button></li>
                                                          <li><button onClick={(e) => handleClickRole(e, student.clubs[0].clubId, student.email)}>joint secretary</button></li>
                                                          <li><button onClick={(e) => handleClickRole(e, student.clubs[0].clubId, student.email)}>member</button></li>
                                                        </ul>
                                                      </div>
                                                    </div>

                                                    {/* Remove Button */}
                                                    <div className="tooltip tooltip-top" data-tip="Remove position">
                                                      <button className="cursor-pointer" onClick={() => handleRemoveRole(student.clubs[0].clubId, student.email)}>
                                                        <img
                                                          src={del}
                                                          alt="Remove"
                                                          className="w-4 hover:scale-110 transition-transform"
                                                        />
                                                      </button>
                                                    </div>
                                                  </td>
                                                </tr>
                                              ))}
                                          </tbody>

                                          <tfoot>
                                            <tr className="m-2 mt-5">
                                              <td>
                                                <button className="btn btn-sm btn-outline btn-error" onClick={() => handleClear(club._id)}>clear all</button>
                                              </td>
                                            </tr>
                                          </tfoot>
                                        </table>
                                      </div>

                                    )

                                }
                              </form>
                            </div>
                          </div>
                        </dialog>
                      </div>


                      <h2 className="lg:font-bold text-lg text-[17px] font-bold text-secondary mt-2 mb-6 text-center">
                        Events
                      </h2>

                      {
                        club.events.map((event) => (
                          <div className="flex flex-col gap-2" key={event.eventId}>

                            <h2 className="lg:font-bold text-md text-[19px] font-bold text-info" >{event.eventName}</h2>

                            <img src={edit} className="w-5 absolute right-2 hover:cursor-pointer" alt="edit" onClick={() => handleEditEvent(event, club._id)} />
                            <p className="text-accent w-17 absolute right-9 hover:cursor-pointer underline" onClick={() => handleEventReg(club._id, event.eventId)}>view register</p>
                            <dialog id="my_modal_6" className="modal">
                              <div className="modal-box w-11/12 max-w-xl">
                                <div className="modal-action flex flex-col items-start w-full">
                                  <form method="dialog" className="w-full">
                                    {/* Close button */}
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                                      onClick={() => document.getElementById("my_modal_6").close()}
                                    >
                                      ✕
                                    </button>

                                    <label className="floating-label flex flex-col w-full mt-4">
                                      <span className="text-sm font-medium text-secondary mb-1">
                                        Event Name
                                      </span>
                                      <input
                                        type="text"
                                        placeholder="Event name"
                                        className="input input-md w-full focus:ring-0 focus:outline-none focus:border-secondary"
                                        required
                                        pattern="[A-Za-z ]+"
                                        minLength="3"
                                        maxLength="14"
                                        title="Only letters"
                                        value={editEventName}
                                        onChange={(e) => setEditEventName(e.target.value)}
                                        autoComplete="on"
                                      />
                                    </label>
                                    <label className="floating-label flex flex-col w-full mt-4">
                                      <span className="text-sm font-medium text-secondary mb-1" >About Event</span>
                                      <textarea

                                        placeholder="About Event"
                                        required
                                        pattern="[A-Za-z ]+" minLength="3" maxLength="100" title="Only letters"
                                        className="textarea textarea-ghost input input-md w-full focus:border-secondary focus:ring-0 focus:outline-none"
                                        value={editEventDesc}
                                        onChange={(e) => setEditEventDesc(e.target.value)}
                                        autoComplete="on"
                                      />
                                    </label>

                                    <label className="floating-label flex flex-col w-full mt-4">
                                      <span className="text-sm font-medium text-secondary mb-1">
                                        Venue
                                      </span>
                                      <input
                                        type="text"
                                        placeholder="Venue"
                                        className="input input-md w-full focus:ring-0 focus:outline-none focus:border-secondary"
                                        required
                                        pattern="^[A-Za-z][A-Za-z0-9 \-]*$"
                                        minLength="3"
                                        maxLength="30"
                                        title="start with letter and can contain numbers, hyphens, and spaces"
                                        value={editEventVenue}
                                        onChange={(e) => setEditEventVenue(e.target.value)}
                                        autoComplete="on"
                                      />
                                    </label>
                                    <div className="flex justify-end mt-4">
                                      <button type="submit" className="btn btn-success" onClick={() => handleUpdateEvent(selectedEvent, selectedClubId)}>
                                        Save
                                      </button>
                                    </div>
                                  </form>
                                </div>
                              </div>
                            </dialog>



                            <h2 className="font-bold">
                              <span className="font-light">{event.eventDescription}</span>
                            </h2>
                            <h2 className="font-bold">
                              <span className="text-orange-400">Date : </span>
                              <span className="font-light">{new Date(event.eventDate).toDateString('en-IN')}</span>
                            </h2>
                            <h2 className="font-bold">
                              <span className="text-orange-400">Venue : </span><span className="font-light">{event.eventVenue}</span>
                            </h2>
                            <h2 className="font-bold">
                              <span className="text-orange-400">Registration Start : </span><span className="font-light">{new Date(event.eventRegistrationStart).toDateString('en-IN')}</span>
                            </h2>
                            <h2 className="font-bold">
                              <span className="text-orange-400">Registration End : </span><span className="font-light">{new Date(event.eventRegistrationEnd).toDateString('en-IN')}</span>
                            </h2>
                            <h2 className="font-bold mb-10">
                              <span className="text-orange-400">Access : </span><span className="font-light">{event.eventAccess}</span>
                            </h2>

                          </div>
                        ))
                      }

                      {/* events add */}
                      <p className="text-blue-500 underline text-md text-end hover:cursor-pointer" onClick={() => handleAddEvent(club._id)}>Add</p>
                      <dialog id="my_modal_5" className="modal">
                        <div className="modal-box w-11/12 max-w-5xl lg:max-w-lg lg:px-3">
                          <form method="dialog" onSubmit={handleEventDetail} autoComplete="on">
                            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => document.getElementById("my_modal_5").close()}>✕</button>
                            <div className="modal-action flex flex-col items-center gap-4">
                              <div
                                role="alert"
                                className="flex items-center gap-2 text-sm text-gray-600 mt-1"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  className="stroke-info h-4 w-4 shrink-0"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                <span>Date and access cannot be modified after the event is created</span>
                              </div>

                              <label className="floating-label inline-flex flex-col items-start gap-1 w-full max-w-sm lg:max-w-md">
                                <span className="text-sm font-medium text-secondary">Event Name</span>
                                <input
                                  name="eventname"
                                  type="text"
                                  placeholder="Event Name"
                                  className="input input-md w-full focus:ring-0 focus:outline-none focus:border-secondary"
                                  required
                                  pattern="[A-Za-z ]+" minLength="3" maxLength="14" title="Only letters"
                                  autoComplete="on"

                                />

                              </label>
                              <label className="floating-label inline-flex flex-col items-start gap-1 w-full max-w-sm lg:max-w-md">
                                <span className="text-sm font-medium text-secondary" >About Event</span>
                                <textarea
                                  name="about"
                                  placeholder="About Event"
                                  required
                                  pattern="[A-Za-z ]+" minLength="3" maxLength="100" title="Only letters"
                                  className="textarea textarea-ghost input input-md w-full focus:border-secondary focus:ring-0 focus:outline-none"
                                  autoComplete="on"
                                />
                              </label>
                              <label className="floating-label inline-flex flex-col items-start gap-1 w-full max-w-sm lg:max-w-md">
                                <span className="text-sm font-medium text-secondary">Venue</span>
                                <input
                                  name="venue"
                                  type="textbox"
                                  placeholder="Venue"
                                  required
                                  pattern="^[A-Za-z][A-Za-z0-9 \-]*$" minLength="3" maxLength="300" title="start with letters, numbers, space, hyphen only"
                                  className="input input-md w-full focus:border-secondary focus:ring-0 focus:outline-none"
                                  autoComplete="on"
                                />
                              </label>
                              {/* Date Picker for event */}
                              <button
                                type="button"
                                className="floating-label input inline-flex flex-col items-start gap-1 w-full max-w-sm lg:max-w-md focus:border-secondary focus:ring-0 focus:outline-none hover:bg-transparent hover:transform-none"
                                onClick={() => setShowPopover(!showPopover)}
                              >

                                {selectedDate ? (
                                  <>
                                    <span className="text-sm font-medium text-secondary">Event Date</span>

                                    <div className="mt-2">
                                      {selectedDate}
                                      <span className="absolute right-3 top-2 text-gray-400">📅</span>
                                    </div>
                                  </>
                                ) : (
                                  <div className="mt-2 text-gray-400">
                                    Event Date
                                    <span className="absolute right-3 top-2 text-gray-400">📅</span>
                                  </div>
                                )}
                              </button>


                              {showPopover && (
                                <div className="absolute top-12 right-0 bg-base-100 rounded-box shadow-lg z-50">
                                  <calendar-date class="cally" id="cally">
                                    <svg
                                      aria-label="Previous"
                                      className="fill-current size-4"
                                      slot="previous"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M15.75 19.5 8.25 12l7.5-7.5" />
                                    </svg>
                                    <svg
                                      aria-label="Next"
                                      className="fill-current size-4"
                                      slot="next"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                    </svg>
                                    <calendar-month></calendar-month>
                                  </calendar-date>
                                </div>
                              )}
                              {/* Date Picker for registration start */}
                              <button
                                type="button"
                                className="floating-label input inline-flex flex-col items-start gap-1 w-full max-w-sm lg:max-w-md focus:border-secondary focus:ring-0 focus:outline-none hover:bg-transparent hover:transform-none"
                                onClick={() => setShowStartPopover(!showStartPopover)}
                              >

                                {registrationStart ? (
                                  <>
                                    <span className="text-sm font-medium text-secondary"> Registration Start Date</span>

                                    <div className="mt-2">
                                      {registrationStart}
                                      <span className="absolute right-3 top-2 text-gray-400">📅</span>
                                    </div>
                                  </>
                                ) : (
                                  <div className="mt-2 text-gray-400">
                                    Registration Start Date
                                    <span className="absolute right-3 top-2 text-gray-400">📅</span>
                                  </div>
                                )}
                              </button>

                              {showStartPopover && (
                                <div className="absolute top-12 right-0 bg-base-100 rounded-box shadow-lg z-50">
                                  <calendar-date class="cally" id="cally-start">
                                    <svg
                                      aria-label="Previous"
                                      className="fill-current size-4"
                                      slot="previous"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M15.75 19.5 8.25 12l7.5-7.5" />
                                    </svg>
                                    <svg
                                      aria-label="Next"
                                      className="fill-current size-4"
                                      slot="next"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                    </svg>
                                    <calendar-month></calendar-month>
                                  </calendar-date>
                                </div>
                              )}
                              {/* Date Picker for registration end */}
                              <button
                                type="button"
                                className="floating-label input inline-flex flex-col items-start gap-1 w-full max-w-sm lg:max-w-md focus:border-secondary focus:ring-0 focus:outline-none hover:bg-transparent hover:transform-none"
                                onClick={() => setShowEndPopover(!showEndPopover)}
                              >
                                {registrationEnd ? (
                                  <>
                                    <span className="text-sm font-medium text-secondary">Registration End Date</span>
                                    <div className="mt-2">
                                      {registrationEnd}
                                      <span className="absolute right-3 top-2 text-gray-400">📅</span>
                                    </div>
                                  </>
                                ) : (
                                  <div className="mt-2 text-gray-400">
                                    Registration End Date
                                    <span className="absolute right-3 top-2 text-gray-400">📅</span>
                                  </div>
                                )}
                              </button>

                              {showEndPopover && (
                                <div className="absolute top-12 right-0 bg-base-100 rounded-box shadow-lg z-50">
                                  <calendar-date class="cally" id="cally-end">
                                    <svg
                                      aria-label="Previous"
                                      className="fill-current size-4"
                                      slot="previous"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M15.75 19.5 8.25 12l7.5-7.5" />
                                    </svg>
                                    <svg
                                      aria-label="Next"
                                      className="fill-current size-4"
                                      slot="next"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                    </svg>
                                    <calendar-month></calendar-month>
                                  </calendar-date>
                                </div>
                              )}
                              <label className="floating-label inline-flex flex-row items-start gap-2 w-full max-w-sm lg:max-w-md">
                                Intra department<input type="radio" name="radio-5" className="radio radio-secondary" value="Intra department" checked={access === "Intra department"}
                                  onChange={(e) => setAccess(e.target.value)} />
                              </label>
                              <label className="floating-label inline-flex flex-row items-start gap-8 w-full max-w-sm lg:max-w-md">
                                Intra college<input type="radio" name="radio-5" className="radio radio-secondary" value="Intra college" checked={access === "Intra college"}
                                  onChange={(e) => setAccess(e.target.value)} />
                              </label>
                              <label className="floating-label inline-flex flex-row items-start gap-8 w-full max-w-sm lg:max-w-md">
                                Inter college<input type="radio" name="radio-5" className="radio radio-secondary" value="Inter college" checked={access === "Inter college"}
                                  onChange={(e) => setAccess(e.target.value)} />
                              </label>

                              <div className="flex justify-end w-full max-w-sm lg:max-w-md">
                                <button className="btn btn-secondary" type="submit">Create</button>
                              </div>
                            </div>

                          </form>
                        </div>
                      </dialog>

                      {/* Event reg students display */}

                      <div className="card-actions justify-end">
                        <dialog id="my_modal_7" className="modal">
                          <div className="modal-box w-11/12 max-w-5xl lg:max-w-3xl lg:px-3">
                            <div className="modal-action">
                              <form method="dialog">
                                {/* close button */}
                                <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                                  ✕
                                </button>
                              </form>
                            </div>

                            <h2 className="text-lg font-bold text-secondary text-center mb-4 lg:text-2xl">
                              Event Registration
                            </h2>

                            {/* If no data loaded */}
                            {!eventRegData ? (
                              <p className="text-center text-lg">Loading...</p>
                            ) : eventRegData.registered.length === 0 ? (
                              <p className="text-2xl font-bold text-red-600 text-center">
                                No Students Registered
                              </p>
                            ) : (
                              <div className="max-h-[70vh] max-w-[85vw] overflow-x-auto overflow-y-auto relative">
                                <table className="table w-full text-sm md:text-base">
                                  <thead>
                                    <tr>
                                      <th></th>
                                      <th>Roll Number</th>
                                      <th>Name</th>
                                      <th>Email</th>
                                      <th>Department</th>
                                      <th>College</th>
                                      <th>Registered At</th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {eventRegData.registered.map((student, index) => (
                                      <tr key={student._id} className="hover:bg-base-200">
                                        <td>{index + 1}</td>

                                        <td>{student.rollno}</td>
                                        <td>{student.name}</td>
                                        <td>{student.email}</td>
                                        <td>{student.department}</td>
                                        <td>{student.college}</td>

                                        <td>
                                          {new Date(student.registeredAt).toLocaleString("en-IN")}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </dialog>
                      </div>


                    </div>
                  </div >
                </div >
              ))
            ) :
              (
                <div className="scroll-mt-32 mb-10 p-6 flex">
                  <h1 className="text-2xl font-bold text-xl">No Clubs Found</h1>
                </div>
              ))
        }

      </div >
    </>
  );
}

export default CoordinatorDashboard;
