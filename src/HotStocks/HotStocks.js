import React, { useEffect, useState } from "react";
import axios from "axios";
import { Tab } from "@headlessui/react";
import { Fragment } from "react";
import "./HotStock.css";
let currentDayData = [];
let lastDayData = [];
let Risers = [];
let Fallers = [];


const callApi = async (hotStocks, setRisers, setFallers) => {
  const api_key = "WVA7522VPWWOJAVA";

  try {
    const promises = hotStocks.map(async (stock) => {
      const { data } = await axios.get(
        `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${stock}.LON&outputsize=compact&apikey=${api_key}`
      );
      
      // Get the dates dynamically
      const timeSeries = data["Time Series (Daily)"];
      if (!timeSeries) {
        throw new Error(`No data available for stock: ${stock}`);
      }

      const dates = Object.keys(timeSeries); // Array of available dates
      const currentDay = dates[0]; // Most recent date
      const lastDay = dates[1]; // Previous trading day

      return {
        stock,
        currentDay: timeSeries[currentDay]["4. close"],
        lastDay: timeSeries[lastDay]["4. close"],
      };
    });

    const results = await Promise.all(promises);

    results.forEach(({ stock, currentDay, lastDay }) => {
      let temp = currentDay - lastDay;

      if (temp > 0) {
        Risers.push({ stock, value: currentDay });
      } else {
        Fallers.push({ stock, value: currentDay });
      }
    });

    setRisers(Risers);
    setFallers(Fallers);

  } catch (error) {
    console.error("Error fetching data:", error);
  }
};

const HotStocks = () => {
  

  const hotStocks = [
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

  const [risers, setRisers] = useState([]);
  const [fallers, setFallers] = useState([]);

 
  useEffect(() => {
    callApi(hotStocks, setRisers, setFallers);
  }, [hotStocks]);

  return (
    <div className="flex justify-end">
      <div className="p-4">
        <h5>Hot Stocks</h5>
        <Tab.Group>
          <Tab.List>
            <Tab as={Fragment}>
              {({ selected }) => (
                <button
                  className={
                    selected
                      ? "bg-blue-500 text-white p-2 rounded-md"
                      : "bg-white text-black p-2 rounded-md"
                  }
                >
                  Risers
                </button>
              )}
            </Tab>
            <Tab as={Fragment}>
              {({ selected }) => (
                <button
                  className={
                    selected
                      ? "bg-blue-500 text-white p-2 rounded-md"
                      : "bg-white text-black p-2 rounded-md"
                  }
                >
                  Fallers
                </button>
              )}
            </Tab>
          </Tab.List>
          <Tab.Panels>
            <Tab.Panel>
              <table className="table-auto">
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {risers.map((data, index) => (
                    <tr key={index}>
                      <td className="value-cell">{data.stock}</td>
                      <td className="value-cell">{data.value}</td>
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
                  </tr>
                </thead>
                <tbody>
                  {fallers.map((data, index) => (
                    <tr key={index}>
                      <td className="value-cell">{data.stock}</td>
                      <td className="value-cell">{data.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default React.memo(HotStocks);
