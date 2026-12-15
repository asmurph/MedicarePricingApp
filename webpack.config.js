const path = require("path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  mode: "development",

  entry: "./src/index.js",

  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true
  },

  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        type: "javascript/auto",
        use: {
          loader: "babel-loader"
        }
      },
      {
        test: /\.css$/,
        type: "asset/source"
      }
    ]
  },

  plugins: [
    new webpack.DefinePlugin({
      PRICING_CONFIG: JSON.stringify({
        clientId: process.env.PRICING_CLIENT_ID || "",
        tenantId: process.env.PRICING_TENANT_ID || "",
        apiScope: process.env.PRICING_API_SCOPE || "",
        apiBaseUrl: process.env.PRICING_API_BASE_URL || "https://localhost:7205"
      })
    }),
    new HtmlWebpackPlugin({
      template: "./public/index.html"
    })
  ],

  devServer: {
    static: "./dist",
    port: 3000,
    open: true
  },

  devtool: "source-map"
};