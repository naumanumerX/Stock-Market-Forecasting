
from flask import Flask, request, jsonify
from flask_cors import CORS
import asyncio
import traceback

from model import run_ml_algorithm, run_about

app = Flask(__name__)

CORS(app)

ml_result = None
stock_symbol = None


# =====================================
# SEND STOCK DATA
# =====================================

@app.route('/sendData', methods=['POST'])
def handle_input():

    global ml_result, stock_symbol

    try:

        data = request.get_json(silent=True) or {}

        stock_symbol = str(
            data.get('stock_symbol', '')
        ).strip().upper()

        if not stock_symbol:

            return jsonify({
                'error': 'Please enter a stock symbol'
            }), 400

        print("Received stock symbol:", stock_symbol)

        # Run ML algorithm
        ml_result = asyncio.run(
            run_ml_algorithm(stock_symbol)
        )

        if ml_result is None:

            return jsonify({
                'error': 'Unable to generate stock prediction'
            }), 502

        return jsonify({
            'stock_symbol': stock_symbol,
            'ml_result': ml_result
        }), 200

    except Exception as e:

        traceback.print_exc()

        return jsonify({
            'error': str(e)
        }), 500


# =====================================
# GET PREDICTION
# =====================================

@app.route('/getPrediction', methods=['POST'])
def algorithm_response():

    global ml_result, stock_symbol

    data = request.get_json(silent=True) or {}

    requested_symbol = str(
        data.get('stock_symbol', stock_symbol or '')
    ).strip().upper()

    if ml_result is None:

        return jsonify({
            'error': 'No prediction available. Submit stock data first.'
        }), 404

    return jsonify({
        'stock_symbol': requested_symbol,
        'ml_result': ml_result
    }), 200


# =====================================
# COMPANY INFORMATION
# =====================================

@app.route('/about', methods=['POST'])
def about():

    global stock_symbol

    try:

        data = request.get_json(silent=True) or {}

        requested_symbol = str(
            data.get('stock_symbol', stock_symbol or '')
        ).strip().upper()

        if not requested_symbol:

            return jsonify({
                'error': 'Please enter a stock symbol'
            }), 400

        print("Received stock symbol:", requested_symbol)

        company_info = run_about(requested_symbol)

        if isinstance(company_info, dict) and 'error' in company_info:

            return jsonify({
                'error': company_info['error']
            }), 502

        return jsonify({
            'about': company_info
        }), 200

    except Exception as e:

        traceback.print_exc()

        return jsonify({
            'error': str(e)
        }), 500


# =====================================
# HOME
# =====================================

@app.route('/', methods=['GET'])
def home():

    return jsonify({
        'message': 'Stock Market Prediction API is running'
    })


# =====================================
# RUN FLASK
# =====================================

if __name__ == '__main__':

    app.run(debug=True)
