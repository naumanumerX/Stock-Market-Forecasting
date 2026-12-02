import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './MarketStatus.css';

const MarketStatus = () => {
  const [stockInfoString, setStockInfoString] = useState('');
  // const [isMarketClosed, setIsMarketClosed] = useState(true);
  let isMarketClosed=true;
  const callApi = async (api_key) => {
    try {
      const response = await axios.get(
        `https://www.alphavantage.co/query?function=TOP_GAINERS_LOSERS&apikey=${api_key}`
      );

      if (response.data['most_actively_traded'] && response.data['most_actively_traded'].length > 0) {
        const topGainersLosers = response.data['most_actively_traded'];
        const infoString = topGainersLosers.map((stock) => `${stock.ticker}: ${stock.change_amount}`).join(' | ');

        setStockInfoString(infoString);
        console.log('Stock Information:', infoString);
      } else {
        console.log('No data available.');
      }
    } catch (error) {
      console.error('Error fetching data:', error.message);
    }
  };

  useEffect(() => {
    const api_key = 'WVA7522VPWWOJAVA';

    const fetchData = async () => {
      await callApi(api_key);
      // Update market status based on fetched data
      // setIsMarketClosed(true);
      isMarketClosed=true;
    };

    fetchData();
  }, []);

  const date = new Date();
  const currentDay = date.getDay();
  const currentDate = date.getDate();
  const month = date.getMonth();
  const monthNames = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
  ];

  const monthName = monthNames[month];
  const openingTime = 8;
  let openingDate = currentDate;

  if (currentDay === 5 && date.getHours() >= 17) {
    openingDate += 3;
    isMarketClosed=true;
  } else if (currentDay === 6 || (currentDay === 7 && date.getHours() < 17)) {
    openingDate += (currentDay === 6) ? 2 : 1;
    isMarketClosed=true;
  } else if (date.getHours() <= 17) {
    // console.log
    openingDate += 0;
    isMarketClosed=false;
  } else {
    openingDate += 1;
    isMarketClosed=true;
  }

  return (
    <div>
      <div>Market Status</div>
      {!isMarketClosed ? (
        <marquee behavior="" direction="" scrollamount={10}>{stockInfoString}</marquee>
      ) : (
        <marquee behavior="" direction="" scrollamount={10}> Market closed - opens at {openingTime}:00 on {openingDate} {monthName}</marquee>
         
       
      )}
    </div>
  );
};

export default MarketStatus;
