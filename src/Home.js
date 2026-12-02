import React from 'react'
import Slideshow from "./Components/Slideshow";
import HotStocks from "./HotStocks/HotStocks";
import StockNews from "./StockNews/StockNews";
import MarketStatus from "./Components/MarketStatus";
import './App.css'

const Home = () => {
  return (
    <div>
        
        <MarketStatus />

        <div className="flex-container">
          <Slideshow />
          <HotStocks />
        </div>

        <StockNews />
    </div>
  )
}

export default Home