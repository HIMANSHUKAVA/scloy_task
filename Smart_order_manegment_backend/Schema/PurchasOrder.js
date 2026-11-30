import mongoose from "mongoose";

const purchase_order_schema = new mongoose.Schema(
    {
        PO_Number: {
            type: String,
            required: true,
            unique: true
        },

        Wholesaler_ID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Wholesaler",
            required: true
        },

        Products: [
            {
                Product_ID: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "products",
                    required: true
                },

                Product_Name: {
                    type: String,
                    required: true
                },

                Quantity: {
                    type: Number,
                    required: true,
                    min: 1
                },

                Purchase_Price: {
                    type: Number,
                    required: true,
                    min: 0
                },

                Total: {
                    type: Number,
                    required: true,
                    min: 0
                },

                Received_Quantity: {
                    type: Number,
                    default: 0,
                    min: 0
                }
            }
        ],

        Subtotal: {
            type: Number,
            required: true,
            min: 0
        },

        Tax: {
            type: Number,
            default: 0,
            min: 0
        },

        Grand_Total: {
            type: Number,
            required: true,
            min: 0
        },

        Order_Date: {
            type: Date,
            default: Date.now
        },

        Expected_Delivery_Date: {
            type: Date
        },

        Status: {
            type: String,
            enum: [
                "Draft",
                "Ordered",
                "Partially Received",
                "Received",
                "Cancelled"
            ],
            default: "Draft"
        },

        Status_History: [
            {
                Status: {
                    type: String
                },
                Changed_At: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

export default purchase_order_schema;