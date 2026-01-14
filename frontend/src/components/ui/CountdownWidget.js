import { useState, useEffect, useRef } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CountdownWidget = ({ shopId, productId = null, collectionId = null }) => {
  const [timer, setTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);
  const evergreenStartRef = useRef(null);

  useEffect(() => {
    fetchTimer();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [shopId, productId, collectionId]);

  const fetchTimer = async () => {
    try {
      const params = new URLSearchParams({ shopId });
      if (productId) params.append("productId", productId);
      if (collectionId) params.append("collectionId", collectionId);

      const response = await axios.get(`${API}/widget/timer?${params.toString()}`);
      const timerData = response.data.timer;

      if (!timerData) {
        setTimer(null);
        setLoading(false);
        return;
      }

      setTimer(timerData);

      if (timerData.type === "fixed") {
        startFixedCountdown(timerData.endDate);
      } else if (timerData.type === "evergreen") {
        startEvergreenCountdown(timerData.id, timerData.duration);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching timer:", error);
      setLoading(false);
    }
  };

  const startFixedCountdown = (endDate) => {
    const calculateTimeLeft = () => {
      const end = new Date(endDate).getTime();
      const now = new Date().getTime();
      const diff = end - now;

      if (diff <= 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setTimeLeft(null);
        setTimer(null);
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds, isUrgent: diff < 3600000 });
    };

    calculateTimeLeft();
    intervalRef.current = setInterval(calculateTimeLeft, 1000);
  };

  const startEvergreenCountdown = (timerId, duration) => {
    const storageKey = `timer_${timerId}_${shopId}`;
    let startTime = localStorage.getItem(storageKey);

    if (!startTime) {
      startTime = new Date().getTime();
      localStorage.setItem(storageKey, startTime);
    } else {
      startTime = parseInt(startTime);
    }

    evergreenStartRef.current = startTime;

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const elapsed = Math.floor((now - evergreenStartRef.current) / 1000);
      const remaining = duration - elapsed;

      if (remaining <= 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        localStorage.removeItem(storageKey);
        setTimeLeft(null);
        setTimer(null);
        return;
      }

      const hours = Math.floor(remaining / 3600);
      const minutes = Math.floor((remaining % 3600) / 60);
      const seconds = remaining % 60;

      setTimeLeft({ hours, minutes, seconds, isUrgent: remaining < 3600 });
    };

    calculateTimeLeft();
    intervalRef.current = setInterval(calculateTimeLeft, 1000);
  };

  const formatTime = (value) => {
    return value.toString().padStart(2, "0");
  };

  if (loading) {
    return null;
  }

  if (!timer || !timeLeft) {
    return null;
  }

  const style = timer.style || {};
  const urgentClass = timeLeft.isUrgent ? "urgent" : "";

  return (
    <div
      data-testid="countdown-widget"
      className={`timer-box ${urgentClass}`}
      style={{
        backgroundColor: style.backgroundColor || "#7C3AED",
        color: style.textColor || "#ffffff",
        borderRadius: style.borderRadius || "8px",
        padding: style.padding || "12px 24px",
        textAlign: "center"
      }}
    >
      <div className="mb-2">
        <div
          className="font-bold text-sm tracking-wide uppercase"
          style={{ fontSize: style.fontSize || "14px" }}
        >
          {timer.headline || "SPECIAL OFFER ENDS IN"}
        </div>
        {timer.subtext && (
          <div className="text-xs opacity-90 mt-1">{timer.subtext}</div>
        )}
      </div>

      <div className="countdown-timer">
        {timeLeft.hours > 0 && (
          <>
            <div className="time-unit">
              <div className="time-value" style={{ color: style.textColor }}>
                {formatTime(timeLeft.hours)}
              </div>
              <div className="time-label" style={{ color: style.textColor }}>
                Hours
              </div>
            </div>
            <span className="separator" style={{ color: style.textColor }}>:</span>
          </>
        )}
        <div className="time-unit">
          <div className="time-value" style={{ color: style.textColor }}>
            {formatTime(timeLeft.minutes)}
          </div>
          <div className="time-label" style={{ color: style.textColor }}>
            Minutes
          </div>
        </div>
        <span className="separator" style={{ color: style.textColor }}>:</span>
        <div className="time-unit">
          <div className="time-value" style={{ color: style.textColor }}>
            {formatTime(timeLeft.seconds)}
          </div>
          <div className="time-label" style={{ color: style.textColor }}>
            Seconds
          </div>
        </div>
      </div>
    </div>
  );
};

export default CountdownWidget;
