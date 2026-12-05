import { useEffect } from "react";

// מניעת כיבוי מסך (במכשירים שתומכים בכך)
export default function useWakeLock() {
  useEffect(() => {
    let lock;
    navigator.wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => lock?.release();
  }, []);
}
