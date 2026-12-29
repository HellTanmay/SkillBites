import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getQuiz,
  getQuizSubmission,
  submitQuiz,
} from "../../Components/Store/QuizzSlice";
import { useParams } from "react-router-dom";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";
import { PiTimerBold } from "react-icons/pi";
import { toast } from "react-hot-toast";
import QuizSubmissions from "../Instructor/QuizSubmissions";

const DisplayQuiz = ({ quizz_id, tests, states }) => {
  const [state, setState] = useState("Menu");
  useEffect(() => { states(state); }, [state, states]);
  const [currQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState({});
  const [remainingTime, setRemainingTime] = useState("");
  const [showQuiz, setShowQuiz] = useState(false);

  const dispatch = useDispatch();
  const [test, setTest] = useState([]);
  const [questionsStatus, setQuestionsStatus] = useState("loading");
  const role = useSelector((state) => state.User.role);
  const loading = useSelector((state) => state.Quizzes.loading);
  const [result, setResult] = useState(null);
  const [checkingSubmission, setCheckingSubmission] = useState(true);
  const { id } = useParams();

  useEffect(() => {
    let current = true;
    dispatch(getQuiz({ id, quizz_id })).then(({ payload }) => {
      if (!current) return;
      const questions = Array.isArray(payload?.data) ? payload.data : null;
      setTest(questions ?? []);
      setQuestionsStatus(questions ? "ready" : "error");
    });
    if (role === "Student") {
      dispatch(getQuizSubmission({ id, quizz_id })).then(({ payload }) => {
        if (!current) return;
        setCheckingSubmission(false);
        if (payload?.data?.marks == null) return;
        setResult(payload.data);
        setState("submitted");
      });
    }
    return () => { current = false; };
  }, [dispatch, id, quizz_id, role]);

  function answer(mark) {
    setSelectedAnswer((prevState) => ({
      ...prevState,
      [currQuestion + 1]: mark,
    }));
  }

  useEffect(() => {
    let timer;
    if (state === "Quizz"&&role==='Student') {
      const quizDurationInSeconds = Number(tests?.duration) * 60;
      if (!Number.isFinite(quizDurationInSeconds) || quizDurationInSeconds <= 0) return;
      setRemainingTime(quizDurationInSeconds);
      timer = setInterval(() => {
        setRemainingTime((prevTime) => {
          if (prevTime === 0) {
            clearInterval(timer);
            return 0;
          } else {
            return prevTime - 1;
          }
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [state, quizz_id]);

  async function submit() {
    const res = await dispatch(
      submitQuiz({ c_id: id, quizz_id, answers: selectedAnswer })
    );
    if (res?.payload?.success) {
      toast.success("Submitted successfully");
      setState("submitted");
      const { payload } = await dispatch(getQuizSubmission({ id, quizz_id }));
      setResult(payload?.data ?? null);
    }else{
      toast.error(res.payload?.message ?? "Could not submit the quiz.");
    }
  }


  useEffect(() => {
    if (remainingTime === 0) {
      setRemainingTime("");
      submit();
    }
  }, [remainingTime]);

  const hours = Math.floor(remainingTime / 3600);
  const minutes = Math.floor((remainingTime % 3600) / 60);
  const seconds = remainingTime % 60;
  const marks = result?.marks < tests?.totalmarks / 2;

  return (
    <>
    <div className="Quiz">
       {role==='Instructor'&&
       <button style={{margin:'10px'}} className= {`btn ${!showQuiz?'btn-success':'btn-warning'}`} 
       onClick={()=>setShowQuiz(prevState=>!prevState)}>{!showQuiz?'View Questions':'View Submissions'}</button>}
     {(role==='Student'||showQuiz)&&(
        <div className="quiz-container">
          {state === "Menu" && (
            <div className="start-quiz d-flex flex-column align-items-center">
              <h1 className="text-center">{tests?.title}</h1>
              <p>
                <span style={{ fontSize: "15pt", fontWeight: "bold" }}>
                  {test?.length}{" "}
                </span>
                questions
              </p>
              <p>Duration: {tests?.duration} minutes</p>
              <p>Total Marks: {tests?.totalmarks}</p>
              {(questionsStatus === "loading" || (role === "Student" && checkingSubmission)) ? <p role="status">Loading quiz…</p> :
                questionsStatus === "error" ? <p role="alert">Couldn’t load quiz questions. Reopen the quiz to try again.</p> :
                test.length === 0 ? <p role="status">This quiz has no questions yet.</p> :
                <button onClick={() => setState("Quizz")}>Start quiz</button>}
            </div>
          )}
          {state === "Quizz" && (
            <div className="quiz-contents d-flex flex-column align-items-center">
             {role!=='Instructor'&& <div className={remainingTime<40?"end-timer":'timer'}>
                <span ><PiTimerBold style={{marginRight:'2px',marginBottom:'3px', color:'black'}}/></span> 
                <span >
                {hours?hours:'00'}:
                {minutes < 10 ? "0" + minutes : minutes}:
                {seconds < 10 ? "0" + seconds : seconds}</span>
              </div>}
              <div className=""><span>{currQuestion+1}/{test?.length}</span></div>
              <div className="quiz-q d-grid gap-3">
                <h3>{currQuestion + 1}.</h3>
                <h3>{test[currQuestion]?.Question}</h3>
              </div>
              <div className="questions ">
                <div className="q-1" aria-label="Answer choices">
                  {["A", "B", "C", "D"].map((choice) => {
                    const question = test[currQuestion];
                    const active = selectedAnswer[currQuestion + 1] === choice ||
                      (role === "Instructor" && question?.Correct === choice);
                    return (
                      <button key={choice} type="button" className={`q ${active ? "active" : ""}`}
                        aria-pressed={active} onClick={() => answer(choice)}>
                        <strong>{choice}.</strong> <span>{question?.[choice]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="navigation-buttons">
                <button
                  className="prev"
                  style={{
                    visibility: currQuestion === 0 ? "hidden" : "visible",
                  }}
                  onClick={() =>
                    currQuestion > 0 ? setCurrentQuestion(currQuestion - 1) : ""
                  }
                >
                  <FaAngleLeft />
                  Prev
                </button>
                {currQuestion !== test.length - 1 ? (
                  <button
                    className="next"
                    onClick={() =>
                      currQuestion < test.length - 1
                        ? setCurrentQuestion(currQuestion + 1)
                        : ""
                    }
                  >
                    Next
                    <FaAngleRight />
                  </button>
                ) : (
                  <div className="qsubmit d-flex justify-content-center w-100">
                   {role==='Student'&& <button onClick={() => submit()}>Submit</button>}
                  </div>
                )}
              </div>
            </div>
          )}
          {state === "submitted" && (
            <div
              className="result d-flex flex-column align-items-center"
              style={{ width: "100%" }}
            >
              {!loading ? (
                <>
                  <p>Your score</p>
                  <section>
                    <span style={{ color: marks ? "red" : "yellowgreen" }}>
                      {result?.marks ?? "—"}
                    </span>
                    <span style={{ border: "none" }}>{tests?.totalmarks}</span>
                  </section>
                </>
              ) : (
                "Please wait.."
              )}
            </div>
          )}
          
        </div>
     )}
     
    </div>
     <div>
     {role==='Instructor'&&!showQuiz&&(
      <QuizSubmissions quizz_id={quizz_id} tests={tests}/>
      )}
    </div>
    </>
  );
};

export default DisplayQuiz;
