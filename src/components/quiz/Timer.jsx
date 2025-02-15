import { localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import clsx from "clsx";
import React, {
  useState,
  useEffect,
  useCallback,
  useImperativeHandle,
  memo,
  forwardRef,
} from "react";
import { MdOutlineTimer } from "react-icons/md";

// timer in second
function Timer(
  {
    className = "",
    duration = 0,
    forceStop = false,
    showTimeOnly = false,
    concise = false,
    timeUpContent,
    onStart = () => {},
    onFinish = () => {},
  },
  ref
) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [timerStarted, setTimerStarted] = useState(false);
  const [timerInterval, setTimerInterval] = useState(null);

  const { t: tQuestion } = useLocale(localeItems.quizQuestion);

  useImperativeHandle(ref, () => ({
    getTotalTime: () => duration - timeLeft,
  }));

  const stopTimmer = useCallback(() => {
    clearInterval(timerInterval);
    setTimerInterval(null);
    onFinish(duration - timeLeft);
  }, [duration, onFinish, timeLeft, timerInterval]);

  useEffect(() => {
    // Create an interval to decrement timeLeft by 1 second
    const timmerId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
      if (!timerStarted) {
        onStart(); // Call the onStart callback when the timer starts
        setTimerStarted(true);
      }
    }, 1000);

    setTimerInterval(timmerId);

    return () => {
      clearInterval(timmerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Exit the timer when timeLeft reaches 0
    if (timeLeft <= 0 || forceStop) {
      stopTimmer();
    }
  }, [forceStop, stopTimmer, timeLeft]);

  const getColor = () => {
    if (timeLeft < 60) {
      return "text-danger";
    }

    if (timeLeft < 60 * 5) {
      return "text-warning";
    }

    return "text-success";
  };

  // Format the timeLeft value into minutes and seconds
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Add leading zeros to seconds if necessary
  const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds;

  const getTimeDisplay = () => {
    if (concise && minutes < 1) {
      return formattedSeconds;
    }

    return `${minutes}:${formattedSeconds}`;
  };

  if (timeLeft <= 0 && timeUpContent) {
    return <span className={className}>{timeUpContent}</span>;
  }

  return showTimeOnly ? (
    <span className={className}>{getTimeDisplay()}</span>
  ) : (
    <div
      className={clsx(
        "text-14 d-flex align-items-center p-2",
        getColor(),
        className
      )}
    >
      <MdOutlineTimer />
      <span className="ps-1">
        {tQuestion("time_left")}: {getTimeDisplay()}
      </span>
    </div>
  );
}

export default memo(forwardRef(Timer));
