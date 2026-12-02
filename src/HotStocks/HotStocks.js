
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Tab } from "@headlessui/react";
import "./HotStock.css";

const HOT_STOCKS = [
  "KGF",
  "PHNX",
  "TSCO",
  "VOD",
  "PRU",
  "BARC",
  "SMT",
  "MNDI",
  "HSBA",
  "SBRY",
  "VTY",
  "LAND",
  "FCIT",
  "SGRO",
  "SHEL",
  "BA"
];

const HotStocks = () => {

  const [risers, setRisers] = useState([]);
  const [fallers, setFallers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let cancelled = false;

    const callApi = async () => {

      setLoading(true);
      setError("");

      const apiKey = "WVA7522VPWWOJAVA";


      if (!apiKey) {
        setError("Alpha Vantage API key is missing.");
        setLoading(false);
        return;
      }

      try {

        const results = await Promise.allSettled(

          HOT_STOCKS.map(async (stock) => {

            const response = await axios.get(
              "https://www.alphavantage.co/query",
              {
                params: {
                  function: "TIME_SERIES_DAILY",
                  symbol: `${stock}.LON`,
                  outputsize: "compact",
                  apikey: apiKey
                }
              }
            );

            const timeSeries =
              response.data["Time Series (Daily)"];

            if (!timeSeries) {
              throw new Error(`No data for ${stock}`);
            }

            const dates = Object.keys(timeSeries).sort(
              (a, b) => new Date(b) - new Date(a)
            );

            if (dates.length < 2) {
              throw new Error(`Insufficient data for ${stock}`);
            }

            const currentDay = Number(
              timeSeries[dates[0]]["4. close"]
            );

            const lastDay = Number(
              timeSeries[dates[1]]["4. close"]
            );

            return {
              stock,
              value: currentDay,
              change: currentDay - lastDay
            };

          })

        );

        if (cancelled) return;

        const validResults = results
          .filter(result => result.status === "fulfilled")
          .map(result => result.value);

        const newRisers = validResults
          .filter(item => item.change > 0)
          .sort((a, b) => b.change - a.change);

        const newFallers = validResults
          .filter(item => item.change < 0)
          .sort((a, b) => a.change - b.change);

        setRisers(newRisers);
        setFallers(newFallers);

        if (validResults.length === 0) {
          setError("No stock data could be retrieved.");
        }

      } catch (err) {

        console.error("Error fetching hot stocks:", err);

        if (!cancelled) {
          setError("Unable to fetch stock market data.");
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    callApi();

    return () => {
      cancelled = true;
    };

  }, []);

  return (

    <div className="flex justify-end">

      <div className="p-4">

        <h5>Hot Stocks</h5>

        {loading && <p>Loading stock data...</p>}

        {error && <p className="text-red-500">{error}</p>}

        {!loading && !error && (

          <Tab.Group>

            <Tab.List>

              <Tab className={({ selected }) =>
                selected
                  ? "bg-blue-500 text-white p-2 rounded-md"
                  : "bg-white text-black p-2 rounded-md"
              }>
                Risers
              </Tab>

              <Tab className={({ selected }) =>
                selected
                  ? "bg-blue-500 text-white p-2 rounded-md"
                  : "bg-white text-black p-2 rounded-md"
              }>
                Fallers
              </Tab>

            </Tab.List>

            <Tab.Panels>

              <Tab.Panel>

                <table className="table-auto">

                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th>Value</th>
                      <th>Change</th>
                    </tr>
                  </thead>

                  <tbody>

                    {risers.map(item => (

                      <tr key={item.stock}>
                        <td className="value-cell">{item.stock}</td>
                        <td className="value-cell">{item.value}</td>
                        <td className="value-cell text-green-600">
                          +{item.change.toFixed(2)}
                        </td>
                      </tr>

                    ))}

                  </tbody>

                </table>

              </Tab.Panel>

              <Tab.Panel>

                <table className="table-auto">

                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th>Value</th>
                      <th>Change</th>
                    </tr>
                  </thead>

                  <tbody>

                    {fallers.map(item => (

                      <tr key={item.stock}>
                        <td className="value-cell">{item.stock}</td>
                        <td className="value-cell">{item.value}</td>
                        <td className="value-cell text-red-600">
                          {item.change.toFixed(2)}
                        </td>
                      </tr>

                    ))}

                  </tbody>

                </table>

              </Tab.Panel>

            </Tab.Panels>

          </Tab.Group>

        )}

      </div>

    </div>

  );

};

export default React.memo(HotStocks);
