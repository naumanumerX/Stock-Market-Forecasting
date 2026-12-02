
import pandas as pd
import yfinance as yf
import asyncio

from datetime import date, timedelta
from statsmodels.tsa.stattools import adfuller
from statsmodels.tsa.statespace.sarimax import SARIMAX


# =====================================
# 1. STOCK SYMBOL CONVERSION
# =====================================

UK_STOCKS = [
    "LLOY", "BARC", "HSBA", "BP", "VOD",
    "SHEL", "AZN", "GSK", "RR", "NG"
]

INDIAN_STOCKS = [
    "RELIANCE", "TCS", "INFY", "HDFCBANK",
    "ICICIBANK", "WIPRO", "SBIN", "TATAMOTORS"
]


def get_ticker(stock_symbol):

    stock_symbol = str(stock_symbol).strip().upper()

    if not stock_symbol:
        raise ValueError("Stock symbol is required")

    # Already has exchange suffix
    if "." in stock_symbol:
        return stock_symbol

    # UK stocks
    if stock_symbol in UK_STOCKS:
        return stock_symbol + ".L"

    # Indian stocks
    if stock_symbol in INDIAN_STOCKS:
        return stock_symbol + ".NS"

    # Default: US or other Yahoo Finance symbols
    return stock_symbol


# =====================================
# 2. DOWNLOAD STOCK DATA
# =====================================

async def download_stock_data(ticker, start_date, end_date):

    try:

        print("Downloading stock data:", ticker)

        df = await asyncio.to_thread(
            yf.download,
            ticker,
            start=start_date,
            end=end_date,
            interval="1d",
            progress=False,
            auto_adjust=True,
            threads=False,
            timeout=30
        )

        if df is None or df.empty:

            raise ValueError(
                f"No stock data found for {ticker}. "
                "Check the ticker or Yahoo Finance connection."
            )

        print("Successfully downloaded:", len(df), "records")

        return df

    except Exception as e:

        print("Stock Download Error:", str(e))
        raise


# =====================================
# 3. EXTRACT CLOSING PRICES
# =====================================

def extract_close_prices(df):

    if isinstance(df.columns, pd.MultiIndex):

        close = df["Close"]

        if isinstance(close, pd.DataFrame):
            close = close.iloc[:, 0]

    else:

        if "Close" not in df.columns:
            raise ValueError("Close price column not found")

        close = df["Close"]

    close = pd.to_numeric(
        close,
        errors="coerce"
    ).dropna()

    if len(close) < 30:

        raise ValueError(
            "Not enough historical stock data"
        )

    return close


# =====================================
# 4. ADF TEST
# =====================================

def adf_test(data):

    data = pd.Series(data).dropna()

    if len(data) < 30:
        raise ValueError("Insufficient data for ADF test")

    result = adfuller(data, autolag="AIC")

    print("ADF Statistics:", result[0])
    print("p-value:", result[1])

    if result[1] <= 0.05:
        print("Data is stationary")
    else:
        print("Data is not stationary")

    return result[1]


# =====================================
# 5. MAIN ML ALGORITHM
# =====================================

async def run_ml_algorithm(stock_symbol):

    try:

        # Convert symbol
        ticker = get_ticker(stock_symbol)

        print("Downloading stock data for:", ticker)

        # Date range
        today = date.today()

        start_date = today - timedelta(days=1000)

        end_date = today + timedelta(days=1)

        print("Starting Date:", start_date)
        print("Ending Date:", today)

        # Download data
        df = await download_stock_data(
            ticker,
            start_date,
            end_date
        )

        # Extract closing prices
        close = extract_close_prices(df)

        print("Total stock records:", len(close))

        # ADF test
        print("\nPerforming ADF Test")

        p_value = adf_test(close)

        # =================================
        # SARIMAX MODEL
        # =================================

        print("\nTraining SARIMAX Model")

        model = SARIMAX(
            close,
            order=(2, 1, 2),
            seasonal_order=(1, 1, 1, 12),
            enforce_stationarity=False,
            enforce_invertibility=False
        )

        fitted_model = model.fit(
            disp=False,
            maxiter=200
        )

        # Predict next five trading observations
        forecast = fitted_model.get_forecast(steps=5)

        predictions = forecast.predicted_mean

        print("\nPredictions:")
        print(predictions)

        # =================================
        # RETURN ORIGINAL STRING FORMAT
        # =================================

        ml_result = str(
            predictions.round(2).values
        )

        print("ML Result:", ml_result)

        return ml_result

    except Exception as e:

        print("ML Algorithm Error:", str(e))

        return None


# =====================================
# 6. COMPANY INFORMATION
# =====================================

def run_about(stock_symbol):

    try:

        ticker = get_ticker(stock_symbol)

        stock_info = yf.Ticker(ticker)

        company_info = stock_info.info

        return company_info

    except Exception as e:

        print("Company Information Error:", str(e))

        return {
            "error": str(e)
        }
