import { useEffect, useState } from "react";

const PickupRequestSubmitted = () => {
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    const now = new Date();
    now.setHours(now.getHours() + 2);

    const formatted = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setDeadline(formatted);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4">
      <div className="max-w-md bg-white p-8 rounded-2xl shadow-xl text-center">
        <h1 className="text-2xl font-bold text-green-700 mb-4">
          Bulk Pickup Request Received!
        </h1>
        <p className="text-gray-700 mb-6">
          Your request has been received. Your delivery partner will soon reach
          out to you.
        </p>
        <p className="text-gray-600 font-medium">
          In the meantime, keep an eye on the bids and choose the best one
          before <span className="text-green-600 font-bold">{deadline}</span>.
        </p>
      </div>
    </div>
  );
};

export default PickupRequestSubmitted;
