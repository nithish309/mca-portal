import { useState, useEffect, useCallback, use } from "react";
import { data, useNavigate } from "react-router-dom";
import axios from "axios";
import jwtDecode from "jwt-decode";
import logo from "/logout (1).png";
import edit from "/pencil.png";
import del from "/bin.png";
import klogo from "/kec-logo.png";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


function AdminDashboard() {
  const [message, setMessage] = useState("");
  const [type, setType] = useState();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const [clubs, setClubs] = useState([]);

  const [home, setHome] = useState(true);
  const [cclub, setCclub] = useState(false);
  const [users, setUsers] = useState(false);

  const [faculty, setFaculty] = useState([]);
  const [facultyemail, setFacultyemail] = useState("");

  const [createclub, setCreateclub] = useState("");
  const [editemail, setEditemail] = useState("");
  const [editname, setEditname] = useState("");
  const [currentClub, setCurrentClub] = useState(null);
  const [editClub, setEditClub] = useState();
  const [deleteId, setDeleteId] = useState("");

  const [loading, setLoading] = useState(true);


  const [report, setReport] = useState(false);
  const [reportdata, setReportdata] = useState([]);
  const [repClub, setRepClub] = useState("");
  const [repcoordinator, setRepcoordinator] = useState("");
  const [filteredClubs, setFilteredClubs] = useState([]);
  const navigate = useNavigate();


  const toggleMenu = () => setMenuOpen(!menuOpen);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // useCallback to stabilize logout
  const handleLogout = useCallback((msg, delay = 2000) => {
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
    handleLogout("Logout successfully");
  };
  // Fetch clubs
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

  // Fetch faculty
  const fetchFaculty = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("https://portal-mca-other-backend.onrender.com/api/faculty/emails", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaculty(res.data.data);
    } catch (error) {
      console.error("Error fetching faculty:", error);
      setMessage("Failed to load faculty");
      setType("error");
    }
  };

  // add club
  const handleCreateClub = async (data) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("https://portal-mca-other-backend.onrender.com/api/create-club", data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(res.data.message);
      setType("success");
      fetchData(); // refresh list
      setCreateclub("");
      setFacultyemail("");
    } catch (error) {
      // console.error("Error adding club:", error.response?.data || error.message);
      setMessage(error.response?.data?.message || "Failed to add club");
      setType("error");
    }
  };

  const handleDialog = (club) => {
    setEditClub(true);
    setEditname(club.name);
    setEditemail(club.coordinators[0].email);
    setCurrentClub(club);
    document.getElementById('my_modal_4').showModal();
  }

  const handleDialogD = (club_id) => {
    setEditClub(false);
    setDeleteId(club_id);
    document.getElementById('my_modal_4').showModal();
  }

  const handleEdit = async (club) => {
    try {
      const token = localStorage.getItem("token");

      // Build update object with new values
      const updatedData = {
        clubName: editname,
        coordinatorEmail: editemail,
      };

      const res = await axios.put(
        `https://portal-mca-other-backend.onrender.com/api/edit-clubs/${club._id}`,
        updatedData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setMessage(res.data.message);
      setType("success");
      fetchData(); // refresh club list
      document.getElementById('my_modal_4').close();
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to edit club");
      setType("error");
    }
  };


  const handleDelete = async () => {
    try {
      const id = deleteId;
      const token = localStorage.getItem("token");
      const res = await axios.delete(
        `https://portal-mca-other-backend.onrender.com/api/delete-clubs/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage(res.data.message);
      setType("success");
      fetchData(); // refresh the club list
      document.getElementById('my_modal_4').close();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete club");
      setType("error");
    }
  }

  const handleFilter = async (e) => {
    e.preventDefault();
    setReport(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("https://portal-mca-other-backend.onrender.com/api/events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReportdata(res.data.data);
    } catch (error) {
      console.error("Error fetching events:", error);
      setMessage(error.response?.data?.message || "Server error");
      setType("error");
    }
    let filtered = [...clubs];

    //  Filter by Date Range (ONLY if both selected)
    if(!startDate && endDate || startDate && !endDate) {
      setMessage("Please select a start date and end date to filter by academic year"); 
      setType("error");
      return;
    }
      
    if (startDate && endDate) {
      filtered = filtered.map((club) => {
        const filteredEvents = club.events.filter((ev) => {
          const eventDate = new Date(ev.eventDate);
          return eventDate >= startDate && eventDate <= endDate;
        });

        return { ...club, events: filteredEvents };
      }).filter((club) => club.events.length > 0);
    }

    //  Filter by Coordinator (ONLY if selected)
    if (repcoordinator) {
      filtered = filtered.filter(
        (club) => club.coordinators[0]?.name === repcoordinator
      );
    }

    //  Filter by Club (ONLY if selected)
    if (repClub) {
      filtered = filtered.filter((club) => club.name === repClub);
    }

    //  Update state
    setFilteredClubs(filtered);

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
      const now = Date.now() / 1000;
      const expiredMessage = "Session expired. Please login again.";

      if (!decoded.exp || decoded.exp < now) {
        handleLogout(expiredMessage, 2000);
        return;
      }

      // Calculate remaining time
      let remainingTime = Math.max(0, (decoded.exp - now) * 1000);
      timeoutId = setTimeout(() => {
        handleLogout(expiredMessage, 2000);
      }, remainingTime);

      fetchData();
      fetchFaculty();

      return () => clearTimeout(timeoutId);
    } catch (error) {
      console.error("Token decoding error:", error);
      handleLogout("Invalid token. Please login again", 2000);
    }
  }, [navigate, handleLogout]);

  const viewClubs = () => {
    setMenuOpen(false);
    setCclub(false);
    setHome(true);
    setUsers(false);
  }

  const createClub = () => {
    setMenuOpen(false);
    setCclub(true);
    setHome(false);
    setUsers(false);
  }

  const viewUsers = () => {
    setMenuOpen(false);
    setCclub(false);
    setHome(false);
    setUsers(true);
  }
  useEffect(() => {
    // if (faculty.length > 0) setFacultyemail(faculty[0].email);
    if (message) {
      setTimeout(() => {
        setMessage("");
      }, 2000);
    }
  }, [message]);

  return (
    <>
      {/* Session or logout message */}
      {message && (
        <div role="alert" className={`alert ${type === 'success' ? 'alert-success' : 'alert-error'} shadow-lg fixed top-30 left-1/2 transform -translate-x-1/2 z-[80]`} >
          {type === 'success' ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          <span>{message}</span>
        </div>
      )}

      {/* Navbar */}
      <div
        className="navbar shadow fixed top-0 left-0 w-full z-50 p-8 bg-gradient-to-b from-indigo-50 to-indigo-100"
        style={{ fontFamily: 'century gothic, Times, serif' }}
      >
        {/* Left: Menu button */}
        <div className="navbar-start flex-1">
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
          <img src={klogo} alt="logo" className="hidden md:block ml-2 w-13 h-12 mr-3 hover:scale-110 transition duration-300 ease-in-out " />

          <h1 className="hidden md:block text-2xl font-bold text-[#03C755] font-poppins">Portal for Clubs and Events</h1>

        </div>


        {/* Right: Search + Profile dropdown */}
        <div className="flex gap-4">
          {/* <input
            type="text"
            placeholder="Search"
            className="input input-bordered w-24 md:w-auto"
          /> */}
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
          <ul className="flex flex-col h-full mt-4">
            <li className="mb-6">
              <a href="#home" onClick={viewClubs}>
                Clubs
              </a>
            </li>
            <li className="mb-6">
              <a href="#crclub" onClick={createClub}>
                Create Clubs
              </a>
            </li>
            <li className="mb-auto">
              <a href="#report" onClick={viewUsers}>
                Report
              </a>
            </li>
            <li
              className="md:hidden sm:block mb-3 px-20"
              onClick={handleManualLogout}
            >
              <img className="w-10 rounded-full" src={logo} alt="Logout" />
            </li>
            <li className="md:hidden sm:block mb-4">{userEmail}</li>
          </ul>
        </div>
      </div>

      {/* Main Page Sections */}
      <div
        className="pt-32 md:pt-40 flex flex-col md:flex-row md:flex-wrap min-h-screen justify-start items-start bg-gradient-to-b from-indigo-100 via-pink-50 to-purple-100"
        style={{ fontFamily: 'Century Gothic, Times, serif' }}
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
            home &&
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
                      <img src={edit} className="w-3 absolute top-1 right-7 hover:cursor-pointer" onClick={() => handleDialog(club)} />
                      <img src={del} className="w-3 absolute top-1 right-2 hover:cursor-pointer" onClick={() => handleDialogD(club._id)} />
                      <h1 className="lg:text-2xl font-bold text-center text-xl font-poppins text-transparent bg-clip-text bg-gradient-to-r from-[#ff00cc] to-[#3333ff]">{club.name}</h1>
                      <h2 className="text-lg text-[17px] font-bold text-secondary font-poppins text-transparent bg-clip-text bg-gradient-to-r from-[#ff00cc] to-[#3333ff]">Coordinator</h2>
                      <h2 className="font-bold">
                        Name : <span className="font-light">{club.coordinators[0].name}</span>
                      </h2>
                      <h2 className="font-bold">
                        Email : <span className="font-light">{club.coordinators[0].email}</span>
                      </h2>
                      <div className="card-actions justify-end">
                        <dialog id="my_modal_4" className="modal">
                          <div className="modal-box w-11/12 max-w-5xl lg:max-w-md max-w-80">
                            <h3 className="font-bold text-lg">{editClub ? "Edit" : "Delete"}</h3>
                            <p className="py-4">{editClub ? "" : "Are you sure you want to delete this club?"}</p>
                            <div className="modal-action">
                              <form method="dialog">
                                {/* if there is a button, it will close the modal */}
                                <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                                {
                                  editClub &&
                                  <fieldset className="fieldset bg-base-200 border-base-200 rounded-box border w-72 p-4 mb-5 lg:w-96">
                                    <legend className="fieldset-legend">Edit Club</legend>

                                    <label className="label">Name</label>
                                    <input type="text" className="input" placeholder="Name" value={editname} onChange={(e) => setEditname(e.target.value)} required />

                                    <label className="label mt-2">Coordinator Email</label>
                                    <select
                                      className="select select-bordered w-full max-w-xs"
                                      value={editemail}
                                      onChange={(e) => setEditemail(e.target.value)}
                                      required
                                    >
                                      <option value="" disabled>
                                        Select Coordinator Email
                                      </option>
                                      {faculty.map((faculty) => (
                                        <option key={faculty._id} value={faculty.email} >
                                          {faculty.email}
                                        </option>
                                      ))}
                                    </select>
                                  </fieldset>

                                }
                                <button className="btn btn-success" onClick={editClub ? (e) => {
                                  e.preventDefault();
                                  handleEdit(currentClub)
                                } : () => handleDelete()}>{editClub ? "save" : "yes"}</button>
                              </form>
                            </div>
                          </div>
                        </dialog>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) :
              (home &&
                <div id="home" className="scroll-mt-32 mb-10 p-6 flex">
                  <h1 className="text-2xl font-bold text-xl">No Clubs Found</h1>
                </div>
              ))
        }

        {/* create clubs Section */}
        {cclub &&
          <div id="crclub" className="scroll-mt-32 mb-10 p-6 mx-auto" style={{ fontFamily: 'century gothic, Times, serif' }}>
            <fieldset className="fieldset bg-base-200 border-base-200 rounded-box border w-80 p-4 mt-20">
              <legend className="fieldset-legend">Add Club</legend>

              <label className="label">Name</label>
              <input type="text" className="input" placeholder="Name" value={createclub} onChange={(e) => setCreateclub(e.target.value)} required />

              <label className="label mt-2">Coordinator Email</label>
              <select
                className="select select-bordered w-full max-w-xs"
                value={facultyemail}
                onChange={(e) => setFacultyemail(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select Coordinator Email
                </option>
                {faculty.map((faculty) => (
                  <option key={faculty._id} value={faculty.email} >
                    {faculty.email}
                  </option>
                ))}
              </select>
              <button className="btn btn-neutral mt-4 w-80" onClick={(e) => {
                e.preventDefault(); // stop form from submitting
                handleCreateClub({ coordinatorEmail: facultyemail, clubName: createclub });
              }}>Create</button>
            </fieldset>
          </div>
        }
        {
          users &&
          <>
            <div className="scroll-mt-32 mb-10 p-6 flex flex-wrap gap-4 w-full justify-center items-center">
              <div>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  placeholderText="Select from Date"
                  className="select w-80 mt-10 lg:mt-0
                shadow-md
                outline-none 
                border-0 
                focus:outline-none"
                />
              </div>

              <div>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  placeholderText="Select to Date"
                  className="select w-80 
                shadow-md
                outline-none 
                border-0 
                focus:outline-none"
                />
              </div>

              <select
                defaultValue="Select a coordinator"
                className="
                select
                shadow-md
                outline-none 
                border-0 
                focus:outline-none
              "
                onChange={(e) => { setRepcoordinator(e.target.value) }}
              >
                <option disabled={true}>Select a coordinator</option>
                {
                  faculty.filter(faculty => faculty.role === "club-coordinator").map((faculty) => (
                    <option key={faculty._id} value={faculty.name} name="coordinator">{faculty.name}</option>
                  ))
                }
              </select>
              <select
                defaultValue="Select a club"
                className="
                select
                shadow-md
                outline-none 
                border-0 
                focus:outline-none
              "
                onChange={(e) => { setRepClub(e.target.value) }}

              >
                <option disabled={true}>Select a club</option>
                {
                  clubs.map((club) => (
                    <option key={club._id} value={club.name} name="club">{club.name}</option>
                  ))
                }
              </select>

              <button className="btn border-0 shadow-md hover:scale-110 duration-300 bg-pink-500 text-white" onClick={(e) => {
                handleFilter(e);
              }}>Generate</button>


              <div className="w-full px-6 mt-8 lg:ml-80">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-white p-5 shadow-lg rounded-xl">
                    <h3 className="text-gray-500 text-sm">Total Events</h3>
                    <p className="text-2xl font-bold text-pink-500">{clubs.reduce((total, club) => total + club.events.length, 0)}</p>
                  </div>

                  <div className="bg-white p-5 shadow-lg rounded-xl">
                    <h3 className="text-gray-500 text-sm">Total Clubs</h3>
                    <p className="text-2xl font-bold text-indigo-500">{clubs.length}</p>
                  </div>

                  <div className="bg-white p-5 shadow-lg rounded-xl">
                    <h3 className="text-gray-500 text-sm">Total Coordinators</h3>
                    <p className="text-2xl font-bold text-green-500">{
                      faculty.filter(
                        (f) => f.role === "club-coordinator"
                      ).length}
                    </p>
                  </div>
                </div>
              </div>

              {
                report &&
                <div className="mt-4 w-[450px] ml-4 lg:w-[1300px] md:w-[1000px]">
                  <div className="overflow-x-auto">
                    <table className="table border-separate [border-spacing:7px]">
                      {/* head */}
                      <thead>
                        <tr>
                          <th className="border-2 border-purple-300">S.No</th>
                          <th className="border-2 border-purple-300">Club</th>
                          <th className="border-2 border-purple-300">Coordinator</th>
                          <th className="border-2 border-purple-300">Event</th>
                          <th className="border-2 border-purple-300">Registration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredClubs.map((club, index) => (
                          <tr key={club._id}>
                            <th className="border-2 border-purple-300">{index + 1}</th>
                            <td className="border-2 border-purple-300">{club.name}</td>
                            <td className="border-2 border-purple-300">{club.coordinators[0]?.name}</td>

                            {/* Event Names */}
                            <td className="border-2 border-purple-300">
                              <ul className="list ml-4">
                                {club.events.map((event, idx) => (
                                  <li key={idx}>{event.eventName}</li>
                                ))}
                              </ul>
                            </td>

                            {/* Registered Counts */}
                            <td className="border-2 border-purple-300">
                              <ul className="list ml-4">
                                {club.events.map((event, idx) => {
                                  const found = reportdata.find((eve) => eve._id === event.eventId);
                                  return (
                                    <li key={idx}>
                                      {found ? found.registered.length : 0}
                                    </li>
                                  );
                                })}
                              </ul>
                            </td>
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>
                </div>

              }

            </div>

          </>
        }
      </div>
    </>

  );
}

export default AdminDashboard;
